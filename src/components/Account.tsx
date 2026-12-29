import { useEffect, useMemo, useState, type FormEvent } from "react";
import Forgot from "./Forgot";
import { api, message, type Order, type User } from "../utils/api";
import { findPart } from "../data/parts";
import type { Language } from "../i18n";
import { money, t } from "../i18n";

type Section = "overview" | "orders" | "wallet" | "profile";

export default function Account({
  user,
  onChange,
  lang,
}: {
  user: User | null;
  onChange: (u: User | null) => void;
  lang: Language;
}) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [section, setSection] = useState<Section>("overview");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [forgot, setForgot] = useState(false);

  useEffect(() => {
    if (!user) return;
    setDisplayName(user.displayName || user.name);
    api<Order[]>("orders")
      .then(setOrders)
      .catch((e) => setError(message(e)));
  }, [user?.name, user?.balance]);

  const totalSpent = useMemo(
    () => orders.reduce((sum, order) => sum + order.total, 0),
    [orders]
  );

  if (user) {
    const nav: { id: Section; label: string; icon: string }[] = [
      { id: "overview", label: t(lang, "dashboard"), icon: "▦" },
      { id: "orders", label: t(lang, "orders"), icon: "▤" },
      { id: "wallet", label: t(lang, "wallet"), icon: "◈" },
      { id: "profile", label: t(lang, "profile"), icon: "◉" },
    ];
    const updateProfile = async (e: FormEvent) => {
      e.preventDefault();
      setBusy(true);
      setError("");
      setNotice("");
      try {
        const updated = await api<User>("profile", { displayName });
        onChange(updated);
        setNotice(t(lang, "saved"));
      } catch (e) {
        setError(message(e));
      } finally {
        setBusy(false);
      }
    };
    const logout = async () => {
      setBusy(true);
      try {
        await api("logout", {});
        onChange(null);
        setOrders([]);
      } catch (e) {
        setError(message(e));
      } finally {
        setBusy(false);
      }
    };

    return (
      <section className="account-layout">
        <aside className="account-sidebar">
          <div className="account-identity">
            <div className="avatar">
              {(user.displayName || user.name).slice(0, 1).toUpperCase()}
            </div>
            <div>
              <strong>{user.displayName || user.name}</strong>
              <small dir="ltr">@{user.name}</small>
              <small>
                {t(lang, "memberSince")}:{" "}
                {new Date(user.createdAt).toLocaleDateString(
                  lang === "fa" ? "fa-IR" : "en-GB"
                )}
              </small>
            </div>
          </div>
          <nav className="account-nav" aria-label={t(lang, "account")}>
            {nav.map((item) => (
              <button
                key={item.id}
                className={section === item.id ? "active" : ""}
                onClick={() => {
                  setSection(item.id);
                  setError("");
                  setNotice("");
                }}
              >
                <span>{item.icon}</span>
                {item.label}
              </button>
            ))}
          </nav>
          <button className="logout-button" onClick={logout} disabled={busy}>
            ↪ {t(lang, "logout")}
          </button>
        </aside>

        <div className="account-content">
          <div className="account-heading">
            <div>
              <span className="eyebrow">GHATCHECHIN ACCOUNT</span>
              <h2>
                {section === "overview"
                  ? t(lang, "welcome") + "، " + (user.displayName || user.name)
                  : nav.find((n) => n.id === section)?.label}
              </h2>
            </div>
            <span className="demo-chip">DEMO ACCOUNT</span>
          </div>
          {error && (
            <p role="alert" className="notice error">
              {error}
            </p>
          )}
          {notice && (
            <p role="status" className="notice success">
              {notice}
            </p>
          )}

          {section === "overview" && (
            <>
              <div className="account-stats">
                <article className="stat-card">
                  <span>{t(lang, "orderCount")}</span>
                  <strong>
                    {orders.length.toLocaleString(
                      lang === "fa" ? "fa-IR" : "en-US"
                    )}
                  </strong>
                  <small>
                    ↗ {lang === "fa" ? "سفارش‌های ثبت‌شده" : "Placed orders"}
                  </small>
                </article>
                <article className="stat-card">
                  <span>{t(lang, "balance")}</span>
                  <strong>{money(lang, user.balance)}</strong>
                  <small>
                    {lang === "fa" ? "اعتبار غیرواقعی" : "Non-cash demo credit"}
                  </small>
                </article>
                <article className="stat-card">
                  <span>
                    {lang === "fa" ? "مجموع خرید آزمایشی" : "Demo spending"}
                  </span>
                  <strong>{money(lang, totalSpent)}</strong>
                  <small>
                    {lang === "fa" ? "مجموع سفارش‌ها" : "Total order value"}
                  </small>
                </article>
              </div>
              <div className="panel-card">
                <div className="panel-title">
                  <h3>{t(lang, "recentOrders")}</h3>
                  <button
                    className="text-button"
                    onClick={() => setSection("orders")}
                  >
                    {lang === "fa" ? "مشاهده همه" : "View all"} ←
                  </button>
                </div>
                {orders.length === 0 ? (
                  <p className="empty-state">{t(lang, "noOrders")}</p>
                ) : (
                  <OrderList orders={orders.slice(0, 3)} lang={lang} />
                )}
              </div>
              <div className="account-info-banner">
                <span>ⓘ</span>
                <p>{t(lang, "walletNotice")}</p>
              </div>
            </>
          )}

          {section === "orders" && (
            <div className="panel-card">
              <h3>{t(lang, "orders")}</h3>
              {orders.length === 0 ? (
                <p className="empty-state">{t(lang, "noOrders")}</p>
              ) : (
                <OrderList orders={orders} lang={lang} />
              )}
            </div>
          )}

          {section === "wallet" && (
            <>
              <div className="wallet-card">
                <span>{t(lang, "balance")}</span>
                <strong>{money(lang, user.balance)}</strong>
                <small>{t(lang, "walletNotice")}</small>
              </div>
              <div className="panel-card">
                <h3>{t(lang, "walletHistory")}</h3>
                <div className="wallet-row">
                  <span>＋ {t(lang, "openingBalance")}</span>
                  <strong className="positive">
                    {money(lang, 200_000_000)}
                  </strong>
                </div>
                {orders.map((order) => (
                  <div className="wallet-row" key={order.key}>
                    <span>
                      − {t(lang, "orderPayment")}{" "}
                      <small>
                        {new Date(order.date).toLocaleDateString(
                          lang === "fa" ? "fa-IR" : "en-GB"
                        )}
                      </small>
                    </span>
                    <strong>{money(lang, order.total)}</strong>
                  </div>
                ))}
              </div>
            </>
          )}

          {section === "profile" && (
            <form className="panel-card profile-form" onSubmit={updateProfile}>
              <h3>{t(lang, "profile")}</h3>
              <label>
                {t(lang, "username")}
                <input value={user.name} disabled dir="ltr" />
              </label>
              <label>
                {t(lang, "email")}
                <input value={user.email || "—"} disabled dir="ltr" />
              </label>
              <label>
                {t(lang, "displayName")}
                <input
                  required
                  minLength={2}
                  maxLength={40}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
              </label>
              <small>{t(lang, "profileHelp")}</small>
              <button className="primary" disabled={busy}>
                {t(lang, "save")}
              </button>
            </form>
          )}
        </div>
      </section>
    );
  }

  if (forgot) return <Forgot onBack={() => setForgot(false)} lang={lang} />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      onChange(await api<User>(mode, { name, password, email }));
      setPassword("");
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="auth-wrap">
      <div className="auth-intro">
        <span className="eyebrow">GHATCHECHIN MEMBER AREA</span>
        <h2>
          {lang === "fa"
            ? "همه‌چیز برای تجربه بهتر خرید"
            : "A better way to manage your build"}
        </h2>
        <p>
          {lang === "fa"
            ? "وارد حساب خود شوید و سفارش‌ها، اعتبار آزمایشی و اطلاعات کاربری‌تان را یک‌جا مدیریت کنید."
            : "Sign in to manage your orders, demo credit, and account details in one place."}
        </p>
        <div className="auth-benefits">
          <span>✓ {lang === "fa" ? "پیگیری سفارش‌ها" : "Order tracking"}</span>
          <span>✓ {lang === "fa" ? "مدیریت حساب" : "Account management"}</span>
          <span>
            ✓ {lang === "fa" ? "ذخیره اعتبار آزمایشی" : "Demo credit history"}
          </span>
        </div>
      </div>
      <form className="auth" noValidate onSubmit={submit}>
        <div className="auth-tabs">
          <button
            type="button"
            className={mode === "login" ? "selected" : ""}
            onClick={() => {
              setMode("login");
              setError("");
            }}
          >
            {t(lang, "login")}
          </button>
          <button
            type="button"
            className={mode === "register" ? "selected" : ""}
            onClick={() => {
              setMode("register");
              setError("");
            }}
          >
            {t(lang, "register")}
          </button>
        </div>
        <h2>{mode === "login" ? t(lang, "login") : t(lang, "register")}</h2>
        <label>
          {t(lang, "username")}
          <input
            dir="ltr"
            autoComplete="username"
            minLength={3}
            maxLength={20}
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        {mode === "register" && (
          <label>
            {t(lang, "email")}
            <input
              dir="ltr"
              type="email"
              required
              autoComplete="email"
              maxLength={100}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
        )}
        <label>
          {t(lang, "password")}
          <input
            dir="ltr"
            type="password"
            autoComplete={
              mode === "login" ? "current-password" : "new-password"
            }
            minLength={8}
            maxLength={64}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        {error && (
          <p role="alert" className="notice error">
            {error}
          </p>
        )}
        <button className="primary auth-submit" disabled={busy}>
          {busy
            ? "…"
            : mode === "login"
            ? t(lang, "login")
            : t(lang, "register")}
        </button>
        {mode === "login" && (
          <button
            className="text-button forgot-link"
            type="button"
            onClick={() => setForgot(true)}
          >
            {t(lang, "forgot")}
          </button>
        )}
        <p className="auth-footnote">
          {lang === "fa"
            ? "ساخت حساب در این نسخه صرفاً برای نمایش قابلیت‌های پروژه است."
            : "Account creation is provided for demonstration purposes."}
        </p>
      </form>
    </section>
  );
}

function OrderList({ orders, lang }: { orders: Order[]; lang: Language }) {
  return (
    <div className="orders-list">
      {orders.map((order) => {
        const items = Object.entries(order.items)
          .map(([id, qty]) => ({ part: findPart(id), qty }))
          .filter((x) => x.part);
        return (
          <article className="order-card" key={order.key}>
            <div className="order-top">
              <div>
                <small>{t(lang, "orderDate")}</small>
                <strong>
                  {new Date(order.date).toLocaleDateString(
                    lang === "fa" ? "fa-IR" : "en-GB"
                  )}
                </strong>
              </div>
              <span className="order-status">{t(lang, "completed")}</span>
            </div>
            <div className="order-items">
              {items.map(({ part, qty }) => (
                <span key={part!.id}>
                  {part!.name} × {qty}
                </span>
              ))}
            </div>
            <div className="order-bottom">
              <span>
                {items.length.toLocaleString(lang === "fa" ? "fa-IR" : "en-US")}{" "}
                {t(lang, "orderItems")}
              </span>
              <strong>{money(lang, order.total)}</strong>
            </div>
          </article>
        );
      })}
    </div>
  );
}
