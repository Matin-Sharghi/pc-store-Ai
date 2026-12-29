import { useMemo, useState } from "react";
import { PARTS } from "../data/parts";
import { type Category } from "../types";
import type { Language } from "../i18n";
import { categoryLabel, money, t } from "../i18n";

const ICONS: Record<Category, string> = {
  cpu: "🧠",
  motherboard: "🧩",
  ram: "⚡",
  gpu: "🎮",
  cooler: "❄️",
  psu: "🔌",
  case: "🖥️",
};

export default function Shop({
  onAdd,
  onBuild,
  lang,
}: {
  onAdd: (id: string) => void;
  onBuild: () => void;
  lang: Language;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | "all">("all");
  const [sort, setSort] = useState("default");
  const [message, setMessage] = useState("");
  const list = useMemo(
    () =>
      PARTS.filter(
        (p) =>
          (category === "all" || p.category === category) &&
          p.name.toLowerCase().includes(query.trim().toLowerCase())
      ).sort((a, b) =>
        sort === "low"
          ? a.price - b.price
          : sort === "high"
          ? b.price - a.price
          : 0
      ),
    [category, query, sort]
  );

  return (
    <section>
      <div className="hero">
        <div>
          <span className="eyebrow">GHATCHECHIN · PC COMPONENTS</span>
          <h2>{t(lang, "heroTitle")}</h2>
          <p>{t(lang, "heroText")}</p>
          <button onClick={onBuild}>
            {t(lang, "startBuild")} <span>←</span>
          </button>
        </div>
        <div className="hero-art" aria-hidden="true">
          ⌘
        </div>
      </div>
      <div className="section-heading">
        <div>
          <span className="eyebrow">COMPONENT CATALOG</span>
          <h2>{t(lang, "shop")}</h2>
        </div>
        <span className="result-count">
          {list.length} {lang === "fa" ? "محصول" : "products"}
        </span>
      </div>
      <div className="filters">
        <input
          type="search"
          aria-label={t(lang, "search")}
          placeholder={t(lang, "search")}
          maxLength={50}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          aria-label={t(lang, "allCategories")}
          value={category}
          onChange={(e) => setCategory(e.target.value as Category | "all")}
        >
          <option value="all">{t(lang, "allCategories")}</option>
          {(
            [
              "cpu",
              "motherboard",
              "ram",
              "gpu",
              "cooler",
              "psu",
              "case",
            ] as Category[]
          ).map((key) => (
            <option key={key} value={key}>
              {categoryLabel(lang, key)}
            </option>
          ))}
        </select>
        <select
          aria-label={t(lang, "allPrices")}
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="default">{t(lang, "allPrices")}</option>
          <option value="low">{t(lang, "lowPrice")}</option>
          <option value="high">{t(lang, "highPrice")}</option>
        </select>
      </div>
      {message && (
        <p role="status" className="notice success">
          {message}
        </p>
      )}
      {list.length === 0 && (
        <p className="empty-state">{t(lang, "notFound")}</p>
      )}
      <ul className="grid product-grid">
        {list.map((p) => (
          <li key={p.id} className="product-card">
            <div className="product-visual">
              <span>{ICONS[p.category]}</span>
              <small>{categoryLabel(lang, p.category)}</small>
            </div>
            <div className="product-info">
              <small className="product-category">
                {categoryLabel(lang, p.category)}
              </small>
              <h3 dir="auto">{p.name}</h3>
              <p className="product-price">{money(lang, p.price)}</p>
              <button
                className="primary"
                onClick={() => {
                  onAdd(p.id);
                  setMessage(`${p.name} — ${t(lang, "addedCart")}`);
                }}
              >
                {t(lang, "addCart")}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
