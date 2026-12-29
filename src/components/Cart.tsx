import { useState } from "react";
import { findPart } from "../data/parts";
import { MAX_QTY } from "../utils/storage";
import type { Cart } from "../types";
import type { Language } from "../i18n";
import { categoryLabel, money, t } from "../i18n";

export default function CartView({
  cart,
  onQty,
  onCheckout,
  lang,
}: {
  cart: Cart;
  onQty: (id: string, qty: number) => void;
  onCheckout: () => Promise<string>;
  lang: Language;
}) {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const rows = Object.entries(cart).flatMap(([id, qty]) => {
    const part = findPart(id);
    return part ? [{ part, qty }] : [];
  });
  if (!rows.length)
    return (
      <div className="empty-panel">
        <span className="empty-icon">🛒</span>
        <h2>{t(lang, "cart")}</h2>
        <p>{status || t(lang, "emptyCart")}</p>
      </div>
    );
  const total = rows.reduce((sum, r) => sum + r.part.price * r.qty, 0);
  return (
    <section className="cart-page">
      <div className="section-heading">
        <div>
          <span className="eyebrow">YOUR SELECTION</span>
          <h2>{t(lang, "cart")}</h2>
        </div>
      </div>
      <div className="panel-card cart-panel">
        <ul>
          {rows.map(({ part, qty }) => (
            <li key={part.id} className="cart-row">
              <div className="cart-product-icon">▦</div>
              <div className="cart-product-name">
                <strong>{part.name}</strong>
                <small>{categoryLabel(lang, part.category)}</small>
              </div>
              <div className="quantity-control">
                <button
                  aria-label={`− ${part.name}`}
                  onClick={() => onQty(part.id, qty - 1)}
                >
                  −
                </button>
                <span>
                  {qty.toLocaleString(lang === "fa" ? "fa-IR" : "en-US")}
                </span>
                <button
                  aria-label={`+ ${part.name}`}
                  disabled={qty >= MAX_QTY}
                  onClick={() => onQty(part.id, qty + 1)}
                >
                  +
                </button>
              </div>
              <strong>{money(lang, part.price * qty)}</strong>
            </li>
          ))}
        </ul>
        <div className="cart-total">
          <span>{t(lang, "total")}</span>
          <strong>{money(lang, total)}</strong>
        </div>
        {status && (
          <p role="status" className="notice">
            {status}
          </p>
        )}
        <button
          className="primary checkout-button"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            setStatus(await onCheckout());
            setBusy(false);
          }}
        >
          {busy ? t(lang, "processing") : t(lang, "checkout")}
        </button>
        <p className="demo-note">ⓘ {t(lang, "walletNotice")}</p>
      </div>
    </section>
  );
}
