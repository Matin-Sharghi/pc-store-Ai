import { createServer } from 'node:http'
import { randomBytes, randomInt, scrypt, timingSafeEqual } from 'node:crypto'
import { readFileSync, writeFileSync, renameSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { extname, join, resolve, sep } from 'node:path'
import { promisify } from 'node:util'

const root = resolve(import.meta.dirname, '..')
const DB = process.env.DB_FILE ?? join(root, 'server/db.json')
const PROD = process.env.NODE_ENV === 'production'
const parts = JSON.parse(readFileSync(join(root, 'src/data/parts.json'), 'utf8'))

const START_BALANCE = 200_000_000 // اعتبار آزمایشی
const balanceOf = name => db.users[name].balance ?? START_BALANCE
const stockOf = id => db.stock?.[id] ?? 5
let db = { users: {}, orders: [], prices: {}, stock: {} }
try { db = JSON.parse(readFileSync(DB, 'utf8')) } catch (e) { if (e.code !== 'ENOENT') throw e }
// حافظه فقط بعد از نوشتن موفق روی دیسک به‌روز می‌شود
const save = (next = db) => { writeFileSync(DB + '.tmp', JSON.stringify(next)); renameSync(DB + '.tmp', DB); db = next }

const hash = async (password, salt) => (await promisify(scrypt)(password, salt, 64)).toString('hex')
async function createUser(name, password, admin, email) {
  const salt = randomBytes(16).toString('hex')
  const passwordHash = await hash(password, salt)
  if (Object.hasOwn(db.users, name) || (email && Object.values(db.users).some(u => u.email === email))) return false
  db.users[name] = { salt, hash: passwordHash, admin, email, displayName: name, createdAt: new Date().toISOString() }
  save()
  return true
}

const { ADMIN_USER, ADMIN_PASSWORD } = process.env
if (ADMIN_USER && ADMIN_PASSWORD?.length >= 8) {
  if (!await createUser(ADMIN_USER, ADMIN_PASSWORD, true) && !db.users[ADMIN_USER].admin)
    console.warn('این نام قبلاً کاربر عادی است؛ نام دیگری برای ادمین بگذار.')
}

const sessions = new Map() // token -> { name, expires }
const attempts = new Map() // ip -> { count, reset }
function limited(ip) {
  const now = Date.now()
  let a = attempts.get(ip)
  if (!a || a.reset < now) attempts.set(ip, a = { count: 0, reset: now + 15 * 60_000 })
  return ++a.count > 20
}

const codes = new Map() // name -> { code, expires, tries }
const { SMTP_USER, SMTP_PASS } = process.env
async function sendCode(to, code) {
  // بدون تنظیم SMTP (حالت توسعه) کد در ترمینال چاپ می‌شود
  if (!SMTP_USER || !SMTP_PASS) return PROD ? console.error('SMTP تنظیم نشده') : console.log(`کد بازیابی ${to}: ${code}`)
  const { default: mailer } = await import('nodemailer')
  await mailer.createTransport({ service: 'gmail', auth: { user: SMTP_USER, pass: SMTP_PASS } })
    .sendMail({ from: SMTP_USER, to, subject: 'کد بازیابی رمز قطعه‌چین', text: `کد شما: ${code} (اعتبار ۱۰ دقیقه)` })
}

class HttpError extends Error { constructor(status, message) { super(message); this.status = status } }
const fail = (status, message) => { throw new HttpError(status, message) }

async function body(req) {
  if (!req.headers['content-type']?.startsWith('application/json')) fail(415, 'درخواست نامعتبر')
  let raw = ''
  for await (const chunk of req) if ((raw += chunk).length > 10_000) fail(413, 'درخواست بزرگ است')
  let data
  try { data = JSON.parse(raw) } catch { fail(400, 'درخواست نامعتبر') }
  return data && typeof data === 'object' ? data : fail(400, 'درخواست نامعتبر')
}

const token = req => /(?:^|; )sid=([a-f0-9]{64})/.exec(req.headers.cookie ?? '')?.[1]
function currentUser(req) {
  const s = sessions.get(token(req))
  return s && s.expires > Date.now() ? publicUser(s.name) : null
}
const publicUser = name => ({ name, displayName: db.users[name].displayName ?? name, email: db.users[name].email ?? '', createdAt: db.users[name].createdAt ?? new Date(0).toISOString(), admin: db.users[name].admin, balance: balanceOf(name) })
const cookie = (res, value, age) => res.setHeader('Set-Cookie', `sid=${value}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${age}${PROD ? '; Secure' : ''}`)

async function api(req, res, path) {
  const route = `${req.method} ${path}`
  const user = currentUser(req)
  const admin = () => user?.admin || fail(403, 'دسترسی ندارید')

  if (route === 'GET /api/me') return user
  if (route === 'GET /api/prices') return db.prices
  if (route === 'GET /api/orders') {
    if (!user) fail(401, 'ابتدا وارد حساب کاربری شوید.')
    return db.orders.filter(o => o.user === user.name).slice().reverse().map(o => ({ ...o, status: o.status ?? 'placed' }))
  }
  if (route === 'POST /api/profile') {
    if (!user) fail(401, 'ابتدا وارد حساب کاربری شوید.')
    const { displayName } = await body(req)
    if (typeof displayName !== 'string' || displayName.trim().length < 2 || displayName.trim().length > 40) fail(400, 'نام نمایشی باید بین ۲ تا ۴۰ نویسه باشد.')
    db.users[user.name].displayName = displayName.trim()
    save()
    return publicUser(user.name)
  }
  if (route === 'POST /api/register' || route === 'POST /api/login') {
    if (limited(req.socket.remoteAddress)) fail(429, 'تلاش زیاد؛ چند دقیقه بعد امتحان کن.')
    const { name, password, email } = await body(req)
    if (typeof name !== 'string' || !/^\w{3,20}$/.test(name) || typeof password !== 'string' || password.length < 8 || password.length > 64)
      fail(400, 'نام کاربری ۳ تا ۲۰ حرف انگلیسی و رمز حداقل ۸ نویسه باشد.')
    if (path === '/api/register') {
      const mail = typeof email === 'string' ? email.trim().toLowerCase() : ''
      if (mail.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) fail(400, 'ایمیل معتبر وارد کن.')
      if (!await createUser(name, password, false, mail)) fail(409, 'نام کاربری یا ایمیل قبلاً ثبت شده است.')
    } else {
      const found = Object.hasOwn(db.users, name) ? db.users[name] : null
      const given = await hash(password, found?.salt ?? 'none')
      if (!found || !timingSafeEqual(Buffer.from(given), Buffer.from(found.hash))) fail(401, 'نام کاربری یا رمز اشتباه است.')
    }
    sessions.delete(token(req))
    const id = randomBytes(32).toString('hex')
    sessions.set(id, { name, expires: Date.now() + 3_600_000 })
    cookie(res, id, 3600)
    return publicUser(name)
  }
  if (route === 'POST /api/forgot' || route === 'POST /api/reset') {
    if (limited(req.socket.remoteAddress)) fail(429, 'تلاش زیاد؛ چند دقیقه بعد امتحان کن.')
    const { email, code, password } = await body(req)
    const mail = typeof email === 'string' ? email.trim().toLowerCase() : ''
    const name = mail && Object.keys(db.users).find(n => db.users[n].email === mail)
    if (path === '/api/forgot') {
      // پاسخ همیشه یکسان است تا معلوم نشود ایمیل ثبت شده یا نه
      const old = name && codes.get(name)
      if (name && !(old && old.expires - Date.now() > 9 * 60_000)) {
        const fresh = String(randomInt(100000, 1000000))
        codes.set(name, { code: fresh, expires: Date.now() + 10 * 60_000, tries: 0 })
        sendCode(mail, fresh).catch(e => console.error('ارسال ایمیل ناموفق:', e.message))
      }
      return null
    }
    if (typeof password !== 'string' || password.length < 8 || password.length > 64) fail(400, 'رمز باید ۸ تا ۶۴ نویسه باشد.')
    const salt = randomBytes(16).toString('hex')
    const passwordHash = await hash(password, salt)
    const entry = name && codes.get(name)
    if (!entry || entry.expires < Date.now() || ++entry.tries > 5 || entry.code !== code) fail(400, 'کد نادرست یا منقضی است.')
    codes.delete(name) // کد فقط یک بار مصرف می‌شود
    save({ ...db, users: { ...db.users, [name]: { ...db.users[name], salt, hash: passwordHash } } })
    for (const [t, s] of sessions) if (s.name === name) sessions.delete(t)
    return null
  }
  if (route === 'POST /api/logout') {
    await body(req)
    sessions.delete(token(req))
    cookie(res, '', 0)
    return null
  }
  if (route === 'POST /api/orders') {
    if (!user) fail(401, 'اول وارد حساب شو.')
    const { cart, key, expected } = await body(req)
    // از اینجا تا ذخیره هیچ await نیست، پس دو درخواست هم‌زمان تداخل ندارند
    if (typeof key !== 'string' || !/^[\w-]{36}$/.test(key)) fail(400, 'درخواست نامعتبر')
    const done = db.orders.find(o => o.user === user.name && o.key === key)
    if (done) return { total: done.total, balance: balanceOf(user.name) } // تکراری: پولی کم نمی‌شود
    const items = Object.entries(cart ?? {})
    if (!items.length) fail(400, 'سبد خالی است.')
    const next = structuredClone(db)
    next.stock ??= {}
    let total = 0
    for (const [id, qty] of items) {
      const part = parts.find(p => p.id === id)
      if (!part || !Number.isInteger(qty) || qty < 1 || qty > 10) fail(400, 'سبد نامعتبر است.')
      if (qty > stockOf(id)) fail(409, `موجودی ${part.name} کافی نیست (${stockOf(id)} عدد).`)
      next.stock[id] = stockOf(id) - qty
      total += (db.prices[id] ?? part.price) * qty // قیمت فقط از سرور
    }
    if (total !== expected) fail(409, 'قیمت‌ها تغییر کرده؛ مبلغ جدید را بررسی کن.')
    const balance = balanceOf(user.name) - total
    if (balance < 0) fail(402, 'اعتبار کیف پول کافی نیست.')
    next.users[user.name].balance = balance
    next.orders.push({ key, user: user.name, items: Object.fromEntries(items), total, date: new Date().toISOString(), status: 'placed' })
    save(next)
    return { total, balance }
  }
  if (route === 'GET /api/admin') { admin(); return { orders: db.orders.slice(-100).reverse(), users: Object.keys(db.users).length, stock: Object.fromEntries(parts.map(p => [p.id, stockOf(p.id)])) } }
  if (route === 'POST /api/admin/price') {
    admin()
    const { id, price } = await body(req)
    if (!parts.some(p => p.id === id) || !Number.isInteger(price) || price < 1 || price > 1e10) fail(400, 'قیمت نامعتبر است.')
    db.prices[id] = price
    save()
    return db.prices
  }
  if (route === 'POST /api/admin/stock') {
    admin()
    const { id, stock } = await body(req)
    if (!parts.some(p => p.id === id) || !Number.isInteger(stock) || stock < 0 || stock > 10_000) fail(400, 'موجودی نامعتبر است.')
    save({ ...db, stock: { ...db.stock, [id]: stock } })
    return null
  }
  fail(404, 'پیدا نشد')
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css' }
const dist = join(root, 'dist')

createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('Referrer-Policy', 'no-referrer')
  try {
    const path = new URL(req.url, 'http://x').pathname
    if (path.startsWith('/api/')) {
      const data = await api(req, res, path)
      res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
      return res.end(JSON.stringify(data))
    }
    const file = join(dist, path === '/' ? 'index.html' : path)
    if (!file.startsWith(dist + sep)) fail(404, 'پیدا نشد')
    const content = await readFile(file).catch(() => fail(404, 'پیدا نشد'))
    res.writeHead(200, {
      'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream',
      'Cache-Control': path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
    })
    res.end(content)
  } catch (e) {
    if (!e.status) console.error(e)
    res.writeHead(e.status ?? 500, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: e.status ? e.message : 'خطای سرور' }))
  }
}).listen(process.env.PORT ?? 3000, () => console.log('server ready'))
