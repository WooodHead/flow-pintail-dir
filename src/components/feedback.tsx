import { useState, type FormEvent } from "react";
import type { SiteLocale } from "../lib/i18n-prefix-seo";
import type { Messages } from "../lib/i18n";

export function FeedbackForm({ locale, t }: { locale: SiteLocale; t: Messages }) {
  const [category, setCategory] = useState<"bug" | "feature_request" | "usability" | "other">("other");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "err">("idle");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (message.trim().length < 5) return;
    setStatus("sending");
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionId: crypto.randomUUID(),
          message: message.trim(),
          email: email.trim(),
          locale,
          category,
          website: "",
        }),
      });
      if (res.ok) {
        setStatus("ok");
        setMessage("");
      } else {
        setStatus("err");
      }
    } catch {
      setStatus("err");
    }
  }

  return (
    <form className="fp-form" onSubmit={onSubmit}>
      <div className="fp-field">
        <label htmlFor="fp-fb-cat">{t.feedbackCategory}</label>
        <select id="fp-fb-cat" value={category} onChange={(e) => setCategory(e.target.value as typeof category)}>
          <option value="other">Pricing update</option>
          <option value="bug">Broken link</option>
          <option value="feature_request">Missing vendor</option>
          <option value="usability">Usability</option>
        </select>
      </div>
      <div className="fp-field">
        <label htmlFor="fp-fb-email">{t.feedbackEmail}</label>
        <input id="fp-fb-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ops@company.com" />
      </div>
      <div className="fp-field">
        <label htmlFor="fp-fb-msg">{t.feedbackMessage}</label>
        <textarea id="fp-fb-msg" required minLength={5} value={message} onChange={(e) => setMessage(e.target.value)} />
      </div>
      {status === "ok" && <div className="fp-notice">{t.feedbackSent}</div>}
      {status === "err" && <div className="fp-notice">{t.feedbackError}</div>}
      <div>
        <button className="fp-btn fp-btn-primary" type="submit" disabled={status === "sending"}>
          {t.feedbackSend}
        </button>
      </div>
    </form>
  );
}
