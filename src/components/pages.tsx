import { lazy, Suspense, useEffect, useState, type FormEvent } from "react";
import { createWindseedAccountHook } from "../lib/shared-kit/directory-account-client";
import { localizePath, type SiteLocale } from "../lib/i18n-prefix-seo";
import type { Messages } from "../lib/i18n";
import { trackEvent } from "../lib/telemetry";

const PRODUCT_ID = "flow-pintail-dir";
const FALLBACK_ORIGIN = "https://flowpintail.windseed.app";
const useAccount = createWindseedAccountHook(PRODUCT_ID, FALLBACK_ORIGIN);

const FeedbackFormLazy = lazy(() => import("./feedback").then((m) => ({ default: m.FeedbackForm })));

export function PricingView({ locale, t }: { locale: SiteLocale; t: Messages }) {
  const { account, startGoogleSignIn, startCheckout } = useAccount();
  const [msg, setMsg] = useState("");
  useEffect(() => { trackEvent("pricing_view"); }, []);

  // 免前置登录直接发起结账
  async function buyPro() {
    trackEvent("checkout_started", "pro");
    const r = await startCheckout("pro");
    if (!r.ok && r.error) setMsg(r.error);
  }

  const zh = locale === "zh" || locale === "zh-tw";

  return (
    <main className="fp-wrap fp-page">
      <h1>{t.pricingTitle}</h1>
      <p className="fp-lead">{t.pricingLead}</p>
      {/* 未登录用户保留次级 Google 登录入口，便于已购用户恢复权限 */}
      {!account.loggedIn && (
        <div className="fp-notice" style={{ marginBottom: 20, maxWidth: 640, display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <span>{zh ? "已有 Pro？使用 Google 登录恢复权限。" : "Already own Pro? Sign in with Google to restore access."}</span>
          <button
            type="button"
            className="fp-btn fp-btn-ghost fp-btn-sm"
            onClick={() => startGoogleSignIn(`${window.location.origin}${localizePath("/pricing", locale)}`)}
          >
            {t.accountSignIn}
          </button>
        </div>
      )}
      {msg && <p className="fp-notice" style={{ marginBottom: 18 }}>{msg}</p>}

      <div className="fp-pricing-grid">
        <div className="fp-card">
          <h3>{t.freePlanTitle}</h3>
          <div className="fp-price-val" style={{ fontSize: 32 }}>{t.freePlanPrice}</div>
          <p>{t.freePlanDesc}</p>
          <div style={{ marginTop: "auto", paddingTop: 10 }}>
            <a className="fp-btn fp-btn-ghost" href="/api/export/sample">{t.exportSampleCta}</a>
          </div>
        </div>
        <div className="fp-card">
          <h3>{t.proPlanTitle}</h3>
          <div className="fp-price-val" style={{ fontSize: 32 }}>{t.proPlanPrice}</div>
          <p>{t.proPlanDesc}</p>
          <div style={{ marginTop: "auto", paddingTop: 10 }}>
            {account.active ? (
              <a className="fp-btn fp-btn-primary" href="/api/export/workbook">{t.exportFullCta}</a>
            ) : (
              <button type="button" className="fp-btn fp-btn-primary" onClick={buyPro}>{t.proPlanCta}</button>
            )}
          </div>
        </div>
        <div className="fp-card">
          <h3>{t.featuredPlanTitle}</h3>
          <div className="fp-price-val" style={{ fontSize: 32 }}>{t.featuredPlanPrice}</div>
          <p>{t.featuredPlanDesc}</p>
          <div style={{ marginTop: "auto", paddingTop: 10 }}>
            <a className="fp-btn fp-btn-ghost" href={localizePath("/submit", locale)}>{t.featuredPlanCta}</a>
          </div>
        </div>
      </div>
      <p className="fp-notice" style={{ marginTop: 26 }}>{t.legalDisclaimer}</p>
    </main>
  );
}

export function ExportView({ locale, t }: { locale: SiteLocale; t: Messages }) {
  const { account, startGoogleSignIn, startCheckout } = useAccount();
  const [runs, setRuns] = useState(2000);
  const [steps, setSteps] = useState(6);
  const [cycle, setCycle] = useState<"annual" | "monthly">("annual");
  const [msg, setMsg] = useState("");

  // 导出页免前置登录直接发起结账
  async function unlock() {
    trackEvent("checkout_started", "pro");
    const r = await startCheckout("pro");
    if (!r.ok && r.error) setMsg(r.error);
  }

  return (
    <main className="fp-wrap fp-page">
      <h1>{t.exportTitle}</h1>
      <p className="fp-lead">{t.exportLead}</p>
      <div className="fp-toolbar" style={{ marginBottom: 22 }}>
        <label className="fp-check">
          <span>{t.calcRunsLabel}:</span>
          <select className="fp-select" value={runs} onChange={(e) => setRuns(Number(e.target.value))}>
            {[500, 2000, 5000, 10000, 40000, 50000].map((r) => <option key={r} value={r}>{r.toLocaleString("en-US")}</option>)}
          </select>
        </label>
        <label className="fp-check">
          <span>{t.calcStepsLabel}:</span>
          <select className="fp-select" value={steps} onChange={(e) => setSteps(Number(e.target.value))}>
            {[3, 6, 10, 20].map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <label className="fp-check">
          <span>{t.calcCycleLabel}:</span>
          <select className="fp-select" value={cycle} onChange={(e) => setCycle(e.target.value as typeof cycle)}>
            <option value="annual">{t.cycleAnnual}</option>
            <option value="monthly">{t.cycleMonthly}</option>
          </select>
        </label>
      </div>

      <div className="fp-hero-ctas" style={{ marginBottom: 22 }}>
        <a className="fp-btn fp-btn-ghost" href={`/api/export/sample?runs=${runs}&steps=${steps}&cycle=${cycle}`} onClick={() => trackEvent("sample_download")}>{t.exportSampleCta}</a>
        {account.active ? (
          <a className="fp-btn fp-btn-primary" href={`/api/export/workbook?runs=${runs}&steps=${steps}&cycle=${cycle}`} onClick={() => trackEvent("export_download")}>{t.exportFullCta}</a>
        ) : (
          <>
            <button type="button" className="fp-btn fp-btn-primary" onClick={unlock}>{t.exportUnlockCta}</button>
            {!account.loggedIn && (
              <button
                type="button"
                className="fp-btn fp-btn-ghost"
                onClick={() => startGoogleSignIn(`${window.location.origin}${localizePath("/export", locale)}`)}
              >
                {t.accountSignIn}
              </button>
            )}
          </>
        )}
      </div>
      {msg && <p className="fp-notice" style={{ marginBottom: 20 }}>{msg}</p>}

      <div className="fp-card" style={{ maxWidth: 680 }}>
        <h3>{t.exportSheetListTitle}</h3>
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li><strong>Inputs</strong> — Monthly runs, average steps, billing cycle, and summary formulas.</li>
          <li><strong>Rate Comparison</strong> — Live Excel IF formulas for all 27 verified pricing models.</li>
          <li><strong>Runs x Steps Matrix</strong> — Side-by-side totals from 500×3 up to 40,000×10 steps.</li>
          <li><strong>Full Directory</strong> — All 160 automation platforms with categories, models, and official URLs.</li>
          <li><strong>iPaaS &amp; Security Scorecard</strong> — Weighted procurement sheet for vendor evaluation.</li>
        </ul>
      </div>
    </main>
  );
}

export function SubmitView({ locale, t }: { locale: SiteLocale; t: Messages }) {
  const { account, startGoogleSignIn, startCheckout } = useAccount();
  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [topic, setTopic] = useState("No-code automation");
  const [summary, setSummary] = useState("");
  const [offer, setOffer] = useState("");
  const [tier, setTier] = useState<"standard" | "badge" | "featured">("standard");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!account.loggedIn) {
      startGoogleSignIn(`${window.location.origin}${localizePath("/submit", locale)}`);
      return;
    }
    setBusy(true); setMsg("");
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name, website, topic, summary, offer, tier }),
      });
      const d = (await res.json().catch(() => ({}))) as { ok?: boolean; id?: string; error?: string };
      if (!res.ok || !d.ok) setMsg(d.error || "Unable to submit right now.");
      else {
        trackEvent("vendor_submitted", tier);
        if (tier === "featured" && d.id) {
          trackEvent("checkout_started", "featured");
          const co = await startCheckout("featured", d.id);
          if (!co.ok && co.error) setMsg(co.error);
        } else {
          setMsg(t.submitSuccess);
          setName(""); setWebsite(""); setSummary(""); setOffer("");
        }
      }
    } finally { setBusy(false); }
  }

  return (
    <main className="fp-wrap fp-page">
      <h1>{t.submitTitle}</h1>
      <p className="fp-lead">{t.submitLead}</p>
      {!account.loggedIn && (
        <div className="fp-notice" style={{ marginBottom: 20, maxWidth: 640 }}>
          <p style={{ margin: "0 0 10px" }}>{t.submitSignInFirst}</p>
          <button type="button" className="fp-btn fp-btn-primary fp-btn-sm" onClick={() => startGoogleSignIn(`${window.location.origin}${localizePath("/submit", locale)}`)}>{t.accountSignIn}</button>
        </div>
      )}
      <form className="fp-form" onSubmit={onSubmit}>
        <div className="fp-field"><label htmlFor="fp-sub-name">{t.submitNameLabel}</label><input id="fp-sub-name" required minLength={2} value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div className="fp-field"><label htmlFor="fp-sub-url">{t.submitUrlLabel}</label><input id="fp-sub-url" type="url" required placeholder="https://" value={website} onChange={(e) => setWebsite(e.target.value)} /></div>
        <div className="fp-field">
          <label htmlFor="fp-sub-topic">{t.submitTopicLabel}</label>
          <select id="fp-sub-topic" value={topic} onChange={(e) => setTopic(e.target.value)}>
            <option>No-code automation</option><option>Execution &amp; OSS</option><option>Developer automation</option>
            <option>AI workflow builders</option><option>Enterprise iPaaS</option><option>Embedded iPaaS</option><option>Webhook &amp; API glue</option>
          </select>
        </div>
        <div className="fp-field"><label htmlFor="fp-sub-sum">{t.submitSummaryLabel}</label><textarea id="fp-sub-sum" required minLength={10} value={summary} onChange={(e) => setSummary(e.target.value)} /></div>
        <div className="fp-field"><label htmlFor="fp-sub-offer">{t.submitOfferLabel}</label><input id="fp-sub-offer" value={offer} onChange={(e) => setOffer(e.target.value)} /></div>
        <div className="fp-field">
          <label htmlFor="fp-sub-tier">{t.submitTierLabel}</label>
          <select id="fp-sub-tier" value={tier} onChange={(e) => setTier(e.target.value as typeof tier)}>
            <option value="standard">{t.tierStandard}</option><option value="badge">{t.tierBadge}</option><option value="featured">{t.tierFeatured}</option>
          </select>
        </div>
        {msg && <div className="fp-notice">{msg}</div>}
        <div><button type="submit" className="fp-btn fp-btn-primary" disabled={busy}>{t.submitBtn}</button></div>
      </form>
    </main>
  );
}

interface SubRow { id: string; name: string; tier: string; status: string }
interface PresetRow { id: string; label: string; runs_per_month: number; steps_per_run: number; billing_cycle: string }

export function AccountView({ locale, t }: { locale: SiteLocale; t: Messages }) {
  const { account, startGoogleSignIn, signOut } = useAccount();
  const [subs, setSubs] = useState<SubRow[]>([]);
  const [presets, setPresets] = useState<PresetRow[]>([]);

  useEffect(() => {
    if (!account.loggedIn) return;
    fetch("/api/submissions", { credentials: "include" }).then((r) => (r.ok ? (r.json() as Promise<{ items?: SubRow[] }>) : null)).then((d) => setSubs(d?.items ?? [])).catch(() => {});
    fetch("/api/presets", { credentials: "include" }).then((r) => (r.ok ? (r.json() as Promise<{ items?: PresetRow[] }>) : null)).then((d) => setPresets(d?.items ?? [])).catch(() => {});
  }, [account.loggedIn]);

  return (
    <main className="fp-wrap fp-page">
      <h1>{t.accountTitle}</h1>
      <p className="fp-lead">{t.accountLead}</p>
      {!account.loggedIn ? (
        <div className="fp-card" style={{ maxWidth: 520 }}>
          <p>{t.submitSignInFirst}</p>
          <div><button type="button" className="fp-btn fp-btn-primary" onClick={() => startGoogleSignIn(`${window.location.origin}${localizePath("/account", locale)}`)}>{t.accountSignIn}</button></div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 20, maxWidth: 760 }}>
          <div className="fp-card">
            <p><strong>{account.email}</strong></p>
            <p className="fp-row-tag">{account.active ? t.accountActivePlan : t.accountFreePlan}</p>
            <div className="fp-hero-ctas" style={{ marginTop: 8 }}>
              {account.active ? <a className="fp-btn fp-btn-primary fp-btn-sm" href="/api/export/workbook">{t.exportFullCta}</a> : <a className="fp-btn fp-btn-primary fp-btn-sm" href={localizePath("/pricing", locale)}>{t.proPlanCta}</a>}
              <button type="button" className="fp-btn fp-btn-ghost fp-btn-sm" onClick={signOut}>{t.accountSignOut}</button>
            </div>
          </div>
          <section className="fp-card">
            <h3>{t.accountPresetsTitle}</h3>
            {presets.length === 0 ? <p>{t.accountEmpty}</p> : <ul>{presets.map((p) => <li key={p.id}>{p.label} — {p.runs_per_month} × {p.steps_per_run} ({p.billing_cycle})</li>)}</ul>}
          </section>
          <section className="fp-card">
            <h3>{t.accountSubmissionsTitle}</h3>
            {subs.length === 0 ? <p>{t.accountEmpty}</p> : <ul>{subs.map((s) => <li key={s.id}>{s.name} ({s.tier}) — {s.status}</li>)}</ul>}
          </section>
        </div>
      )}
    </main>
  );
}

export function MediaCreditsView({ t }: { t: Messages }) {
  const [rows, setRows] = useState<Array<{ slug: string; logoSource: string; previewSource: string; checkedAt: string }>>([]);
  useEffect(() => {
    import("../data/media-credits.json").then((m) => {
      const obj = m.default as Record<string, { logoSource: string; previewSource: string; checkedAt: string }>;
      setRows(Object.entries(obj).map(([slug, v]) => ({ slug, ...v })));
    });
  }, []);
  return (
    <main className="fp-wrap fp-page">
      <h1>{t.creditsTitle}</h1>
      <p className="fp-lead">{t.creditsLead}</p>
      <div className="fp-table-wrap">
        <table className="fp-table">
          <thead><tr><th>Tool slug</th><th>Logo source</th><th>Preview source</th><th>Checked</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.slug}><td className="fp-num">{r.slug}</td><td>{r.logoSource}</td><td>{r.previewSource}</td><td className="fp-num">{r.checkedAt}</td></tr>)}</tbody>
        </table>
      </div>
    </main>
  );
}

export function LegalView({ kind, locale, t }: { kind: "privacy" | "terms" | "refund"; locale: SiteLocale; t: Messages }) {
  const title = kind === "privacy" ? t.privacyTitle : kind === "terms" ? t.termsTitle : t.refundTitle;
  return (
    <main className="fp-wrap fp-page">
      <div className="fp-article">
        <h1>{title}</h1>
        <p className="fp-notice">{t.legalDisclaimer}</p>
        {kind === "privacy" && <><p>FlowPintail uses Windseed Account (Google OAuth) only when you sign in to purchase the Excel workbook, save scenarios, or submit a listing.</p><p>Aggregate visit metrics filter automated bots and never sell email addresses.</p></>}
        {kind === "terms" && <><p>Pricing figures reflect public vendor pages captured on 2026-12-20 for internal budgeting only. Confirm contract quotes, taxes, and overage rates directly with vendors.</p><p>FlowPintail does not provide legal, tax, medical, or HIPAA compliance advice.</p></>}
        {kind === "refund" && <><p>Pro Workbook ($12 one-time) and Featured Listing ($29 one-time) payments are processed via Dodo Payments. Contact us via feedback within 14 days for any billing error or defective file refund.</p></>}
        <h2 style={{ marginTop: 20 }}>{t.feedbackTitle}</h2>
        <p>{t.feedbackLead}</p>
        <Suspense fallback={<p>{t.loadingLabel}</p>}><FeedbackFormLazy locale={locale} t={t} /></Suspense>
      </div>
    </main>
  );
}

export function FeedbackView({ locale, t }: { locale: SiteLocale; t: Messages }) {
  return (
    <main className="fp-wrap fp-page">
      <h1>{t.feedbackTitle}</h1>
      <p className="fp-lead">{t.feedbackLead}</p>
      <Suspense fallback={<p>{t.loadingLabel}</p>}><FeedbackFormLazy locale={locale} t={t} /></Suspense>
    </main>
  );
}
