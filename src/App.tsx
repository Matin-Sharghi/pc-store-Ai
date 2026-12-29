import { useEffect, useState } from "react";
import Shop from "./components/Shop";
import Builder from "./components/Builder";
import CartView from "./components/Cart";
import Account from "./components/Account";
import Admin from "./components/Admin";
import { api, message, type User } from "./utils/api";
import { applyPrices, findPart } from "./data/parts";
import { loadCart, loadSelection, save, MAX_QTY } from "./utils/storage";
import { t, type Language } from "./i18n";

type Tab = "shop" | "builder" | "cart" | "account" | "admin";
export default function App() {
  const [tab, setTab] = useState<Tab>("shop");
  const [cart, setCart] = useState(loadCart);
  const [selection, setSelection] = useState(loadSelection);
  const [user, setUser] = useState<User | null>(null);
  const [, setLoaded] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">(() =>
    localStorage.getItem("theme") === "light" ? "light" : "dark"
  );
  const [lang, setLang] = useState<Language>(() =>
    localStorage.getItem("language") === "en" ? "en" : "fa"
  );
  useEffect(() => {
    api<User | null>("me")
      .then(setUser)
      .catch(() => {});
    api<Record<string, number>>("prices")
      .then((p) => {
        applyPrices(p);
        setLoaded(true);
      })
      .catch(() => {});
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("theme", theme);
  }, [theme]);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "fa" ? "rtl" : "ltr";
    localStorage.setItem("language", lang);
  }, [lang]);
  useEffect(() => save("cart", cart), [cart]);
  useEffect(() => save("build", selection), [selection]);
  const add = (...ids: string[]) =>
    setCart((prev) => {
      const next = { ...prev };
      for (const id of ids) next[id] = Math.min((next[id] ?? 0) + 1, MAX_QTY);
      return next;
    });
  const setQty = (id: string, qty: number) =>
    setCart((prev) => {
      const next = { ...prev, [id]: Math.min(qty, MAX_QTY) };
      if (qty <= 0) delete next[id];
      return next;
    });
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  const checkout = async () => {
    if (!user) {
      setTab("account");
      return t(lang, "loginRequired");
    }
    const id = user.name + JSON.stringify(cart);
    let saved = localStorage.getItem("payment")?.split("|", 2);
    if (saved?.[1] !== id) saved = [crypto.randomUUID(), id];
    localStorage.setItem("payment", saved.join("|"));
    const expected = Object.entries(cart).reduce(
      (sum, [pid, qty]) => sum + (findPart(pid)?.price ?? 0) * qty,
      0
    );
    try {
      const { balance } = await api<{ balance: number }>("orders", {
        cart,
        key: saved[0],
        expected,
      });
      localStorage.removeItem("payment");
      setUser({ ...user, balance });
      setCart({});
      return t(lang, "orderSuccess");
    } catch (e) {
      api<Record<string, number>>("prices")
        .then((p) => {
          applyPrices(p);
          setLoaded((v) => !v);
        })
        .catch(() => {});
      return message(e);
    }
  };
  const tabs: { id: Tab; label: string }[] = [
    { id: "shop", label: t(lang, "shop") },
    { id: "builder", label: t(lang, "builder") },
    { id: "cart", label: t(lang, "cart") },
    { id: "account", label: t(lang, "account") },
  ];
  if (user?.admin) tabs.push({ id: "admin", label: t(lang, "admin") });
  return (
    <div className="app-shell">
      <header className="site-header">
        <a
          className="brand"
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            setTab("shop");
          }}
        >
          <span className="brand-mark">ق</span>
          <span>
            {t(lang, "brand")}
            <small>PC COMPONENTS & BUILDER</small>
          </span>
        </a>
        <nav className="main-nav">
          {tabs.map((item) => (
            <button
              key={item.id}
              className={tab === item.id ? "active" : ""}
              aria-current={tab === item.id ? "page" : undefined}
              onClick={() => setTab(item.id)}
            >
              {item.label}
              {item.id === "cart" && count > 0 && (
                <b className="cart-badge">
                  {count.toLocaleString(lang === "fa" ? "fa-IR" : "en-US")}
                </b>
              )}
            </button>
          ))}
        </nav>
        <div className="header-tools">
          <label className="language-select" aria-label={t(lang, "language")}>
            文{" "}
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value as Language)}
            >
              <option value="fa">فارسی</option>
              <option value="en">English</option>
            </select>
          </label>
          <button
            className="theme-toggle"
            aria-label={theme === "dark" ? t(lang, "light") : t(lang, "dark")}
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? "☼" : "☾"}
          </button>
        </div>
      </header>
      <main className="site-main">
        {tab === "shop" && (
          <Shop lang={lang} onAdd={add} onBuild={() => setTab("builder")} />
        )}
        {tab === "builder" && (
          <Builder
            lang={lang}
            selection={selection}
            onChange={setSelection}
            onAdd={add}
          />
        )}
        {tab === "cart" && (
          <CartView
            lang={lang}
            cart={cart}
            onQty={setQty}
            onCheckout={checkout}
          />
        )}
        {tab === "account" && (
          <Account lang={lang} user={user} onChange={setUser} />
        )}
        {tab === "admin" && user?.admin && <Admin lang={lang} />}
      </main>
      <footer className="site-footer">
        <span>
          © {new Date().getFullYear()} {t(lang, "brand")}
        </span>
        <span>
          {lang === "fa"
            ? "پروژه آموزشی و نمونه‌کار"
            : "Educational portfolio project"}
        </span>
      </footer>
    </div>
  );
}
