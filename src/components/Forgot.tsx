import { useState, type FormEvent } from "react";
import { api, message } from "../utils/api";
import type { Language } from "../i18n";
import { t } from "../i18n";

export default function Forgot({
  onBack,
  lang,
}: {
  onBack: () => void;
  lang: Language;
}) {
  const [step, setStep] = useState<"email" | "code" | "done">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (step === "email") await api("forgot", { email });
      else await api("reset", { email, code: code.trim(), password });
      setStep(step === "email" ? "code" : "done");
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <form className="auth" onSubmit={submit}>
      <button className="text-button" type="button" onClick={onBack}>
        ← {t(lang, "back")}
      </button>
      <h2>{t(lang, "forgotTitle")}</h2>
      {step === "email" && (
        <label>
          {t(lang, "email")}
          <input
            dir="ltr"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
      )}
      {step === "code" && (
        <>
          <p>
            {lang === "fa"
              ? "اگر این ایمیل ثبت شده باشد، کد بازیابی برای آن ارسال شده است."
              : "If this email is registered, a recovery code has been sent."}
          </p>
          <label>
            {t(lang, "code")}
            <input
              dir="ltr"
              inputMode="numeric"
              autoComplete="one-time-code"
              required
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
          </label>
          <label>
            {t(lang, "newPassword")}
            <input
              dir="ltr"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={64}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
        </>
      )}
      {step === "done" && (
        <p role="status" className="notice success">
          {lang === "fa"
            ? "رمز عبور با موفقیت تغییر کرد."
            : "Your password has been reset."}
        </p>
      )}
      {error && (
        <p role="alert" className="notice error">
          {error}
        </p>
      )}
      {step !== "done" && (
        <button className="primary auth-submit" disabled={busy}>
          {busy
            ? "…"
            : step === "email"
            ? t(lang, "sendCode")
            : t(lang, "verify")}
        </button>
      )}
    </form>
  );
}
