import { useState } from "react";
import { PARTS, findPart } from "../data/parts";
import { type Build, type Category, type Selection } from "../types";
import { checkBuild, requiredWatt } from "../utils/compatibility";
import type { Language } from "../i18n";
import { categoryLabel, compatibilityText, money, t } from "../i18n";

interface Props {
  selection: Selection;
  onChange: (s: Selection) => void;
  onAdd: (...ids: string[]) => void;
  lang: Language;
}
export default function Builder({ selection, onChange, onAdd, lang }: Props) {
  const [added, setAdded] = useState(false);
  const chosen = Object.values(selection)
    .map(findPart)
    .filter((p) => p !== undefined);
  const build = Object.fromEntries(chosen.map((p) => [p.category, p])) as Build;
  const errors = checkBuild(build);
  const total = chosen.reduce((sum, p) => sum + p.price, 0);
  const complete = chosen.length === 7;
  const pick = (cat: Category, id: string) => {
    setAdded(false);
    onChange({ ...selection, [cat]: id || undefined });
  };
  return (
    <section className="builder-page">
      <div className="section-heading">
        <div>
          <span className="eyebrow">CUSTOM CONFIGURATOR</span>
          <h2>{t(lang, "builder")}</h2>
          <p>
            {lang === "fa"
              ? "قطعات موردنظر را انتخاب کنید تا سازگاری و هزینه سیستم بررسی شود."
              : "Select components to review compatibility and estimated cost."}
          </p>
        </div>
      </div>
      <div className="builder">
        <div className="builder-options">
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
          ).map((cat) => (
            <label className="builder-field" key={cat}>
              <span>{categoryLabel(lang, cat)}</span>
              <select
                value={selection[cat] ?? ""}
                onChange={(e) => pick(cat, e.target.value)}
              >
                <option value="">{t(lang, "choose")}</option>
                {PARTS.filter((p) => p.category === cat).map((p) => {
                  const others = checkBuild({ ...build, [cat]: undefined });
                  const clash = checkBuild({ ...build, [cat]: p }).some(
                    (e) => !others.includes(e)
                  );
                  return (
                    <option key={p.id} value={p.id}>
                      {clash ? "⚠ " : ""}
                      {p.name} | {money(lang, p.price)}
                    </option>
                  );
                })}
              </select>
            </label>
          ))}
        </div>
        <aside className="build-summary">
          <span className="eyebrow">BUILD SUMMARY</span>
          <h3>{t(lang, "yourBuild")}</h3>
          <div className="build-progress">
            <span style={{ width: `${(chosen.length / 7) * 100}%` }} />
          </div>
          <p>
            {chosen.length.toLocaleString(lang === "fa" ? "fa-IR" : "en-US")}{" "}
            {t(lang, "partsOf")}
          </p>
          <p>
            {t(lang, "suggestedWatt")}:{" "}
            <strong>
              {requiredWatt(build).toLocaleString(
                lang === "fa" ? "fa-IR" : "en-US"
              )}{" "}
              W
            </strong>
          </p>
          <div className="build-total">
            <small>{t(lang, "total")}</small>
            <strong>{money(lang, total)}</strong>
          </div>
          <div role="alert" className="compatibility-messages">
            {errors.map((e) => (
              <p key={e} className="error">
                ⚠ {compatibilityText(lang, e)}
              </p>
            ))}
          </div>
          {complete && errors.length === 0 && (
            <p className="success-text">✓ {t(lang, "compatible")}</p>
          )}
          <button
            className="primary"
            disabled={!complete || errors.length > 0 || added}
            onClick={() => {
              onAdd(...chosen.map((p) => p.id));
              setAdded(true);
            }}
          >
            {added ? t(lang, "buildAdded") : t(lang, "addBuild")}
          </button>
          <button
            className="secondary-button"
            onClick={() => {
              onChange({});
              setAdded(false);
            }}
          >
            {t(lang, "clear")}
          </button>
        </aside>
      </div>
    </section>
  );
}
