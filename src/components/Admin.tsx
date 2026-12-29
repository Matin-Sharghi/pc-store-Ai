import { useEffect, useState } from "react";
import { PARTS, applyPrices } from "../data/parts";
import { api, message } from "../utils/api";
import type { Language } from "../i18n";
import { money, t } from "../i18n";
interface Data {
  users: number;
  stock: Record<string, number>;
  orders: { user: string; total: number; date: string }[];
}
export default function Admin({ lang }: { lang: Language }) {
  const [data, setData] = useState<Data | null>(null);
  const [status, setStatus] = useState("");
  useEffect(() => {
    api<Data>("admin")
      .then(setData)
      .catch((e) => setStatus(message(e)));
  }, []);
  const update = async (id: string, input: HTMLInputElement) => {
    const part = PARTS.find((p) => p.id === id)!;
    if (Number(input.value) === part.price) return;
    try {
      applyPrices(await api("admin/price", { id, price: Number(input.value) }));
      setStatus(t(lang, "savePrice"));
    } catch (e) {
      input.value = String(part.price);
      setStatus(message(e));
    }
  };
  const updateStock = (id: string, value: string) =>
    api("admin/stock", { id, stock: Number(value) })
      .then(() => setStatus(t(lang, "saveStock")))
      .catch((e) => setStatus(message(e)));
  return (
    <section className="admin-page">
      <div className="section-heading">
        <div>
          <span className="eyebrow">ADMINISTRATION</span>
          <h2>{t(lang, "adminTitle")}</h2>
        </div>
      </div>
      {status && (
        <p role="status" className="notice">
          {status}
        </p>
      )}
      {data && (
        <div className="account-stats">
          <article className="stat-card">
            <span>{t(lang, "users")}</span>
            <strong>{data.users}</strong>
          </article>
          <article className="stat-card">
            <span>{lang === "fa" ? "سفارش‌های ثبت‌شده" : "Placed orders"}</span>
            <strong>{data.orders.length}</strong>
          </article>
        </div>
      )}
      <div className="panel-card">
        <h3>{t(lang, "prices")}</h3>
        {PARTS.map((p) => (
          <label key={p.id} className="admin-row">
            <span>{p.name}</span>
            <input
              type="number"
              min={1}
              defaultValue={p.price}
              onBlur={(e) => update(p.id, e.target)}
            />
          </label>
        ))}
      </div>
      <div className="panel-card">
        <h3>{t(lang, "stock")}</h3>
        {data &&
          PARTS.map((p) => (
            <label key={p.id} className="admin-row">
              <span>{p.name}</span>
              <input
                type="number"
                min={0}
                defaultValue={data.stock[p.id]}
                onBlur={(e) => updateStock(p.id, e.target.value)}
              />
            </label>
          ))}
      </div>
      <div className="panel-card">
        <h3>{t(lang, "orders")}</h3>
        {!data?.orders.length ? (
          <p className="empty-state">{t(lang, "noOrders")}</p>
        ) : (
          data?.orders.map((o) => (
            <div className="admin-row" key={o.date + o.user}>
              <span>{o.user}</span>
              <span>
                {new Date(o.date).toLocaleDateString(
                  lang === "fa" ? "fa-IR" : "en-GB"
                )}
              </span>
              <strong>{money(lang, o.total)}</strong>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
