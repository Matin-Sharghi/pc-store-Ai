import { findPart } from '../data/parts'
import { CATEGORIES, type Cart, type Category, type Selection } from '../types'

// localStorage قابل دستکاری است؛ هر چیزی که خوانده می‌شود اعتبارسنجی می‌شود
function read(key: string): [string, unknown][] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(key) ?? '{}')
    return data && typeof data === 'object' ? Object.entries(data) : []
  } catch {
    return []
  }
}

export const MAX_QTY = 10

export const loadCart = (): Cart => Object.fromEntries(
  read('cart').filter((e): e is [string, number] =>
    !!findPart(e[0]) && Number.isInteger(e[1]) && (e[1] as number) > 0 && (e[1] as number) <= MAX_QTY))

export const loadSelection = (): Selection => Object.fromEntries(
  read('build').filter(([cat, id]) =>
    Object.hasOwn(CATEGORIES, cat) && typeof id === 'string' && findPart(id)?.category === (cat as Category))) as Selection

export function save(key: 'cart' | 'build', value: Cart | Selection) {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* حافظه در دسترس نیست */ }
}
