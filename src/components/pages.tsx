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
  const [busyPlan, setBusyPlan] = useState<"pro" | "featured" | null>(null);

  // 与线上账户目录保持一致：Pro $12 享 75 折 -> $9；Featured $29 享 7 折 -> $20.30
  const proRegular = 12;
  const proSale = "9";
  const featuredRegular = 29;
  const featuredSale = "20.30";
  const allAccessUrl = `https://windseed.app/pricing?from=${PRODUCT_ID}`;

  useEffect(() => { trackEvent("pricing_view"); }, []);

  // 免前置登录直接发起收银台结账
  async function handleBuy(plan: "pro" | "featured") {
    setMsg("");
    setBusyPlan(plan);
    trackEvent("checkout_started", plan);
    const r = await startCheckout(plan);
    if (!r.ok && r.error) {
      setMsg(r.error);
      setBusyPlan(null);
    }
  }

  const zh = locale === "zh" || locale === "zh-tw";

  return (
    <main className="fp-wrap fp-page">
      <h1>{t.pricingTitle}</h1>
      <p className="fp-lead">{t.pricingLead}</p>
      {/* 未登录用户保留次级 Google 登录入口，便于已购用户恢复权限 */}
      {!account.loggedIn && (
        <section className="fp-signin-strip">
          <span>
            {zh
              ? "已有 Pro？使用 Google 登录恢复下载权限；新买家可直接免登录结账。"
              : "Already own Pro? Sign in with Google to restore access. New buyers can check out directly below."}
          </span>
          <button
            type="button"
            className="fp-btn fp-btn-ghost fp-btn-sm"
            onClick={() => startGoogleSignIn(`${window.location.origin}${localizePath("/pricing", locale)}`)}
          >
            {t.accountSignIn}
          </button>
        </section>
      )}
      {msg && <p className="fp-notice" style={{ marginBottom: 18 }}>{msg}</p>}

      <div className="fp-pricing-grid">
        <div className="fp-card">
          <div className="fp-tier-head">
            <h3>{t.freePlanTitle}</h3>
          </div>
          <div className="fp-price-row">
            <div className="fp-price-val" style={{ fontSize: 34 }}>$0</div>
          </div>
          <p>{t.freePlanDesc}</p>
          <ul className="fp-plan-bullets">
            <li>{zh ? "在线筛选全部 160 款自动化与 iPaaS 平台及 27 套实测计价模型" : "Browse all 160 automation platforms & 27 verified step-multiplier models"}</li>
            <li>{zh ? "免费下载 10 款热门工具对比示例工作簿 (.xlsx)" : "10-tool editable Excel sample workbook (.xlsx)"}</li>
            <li>{zh ? "免费提交标准厂商收录队列" : "Standard editorial directory submission queue"}</li>
          </ul>
          <div className="fp-plan-foot">
            <a className="fp-btn fp-btn-ghost" href="/api/export/sample">{t.exportSampleCta}</a>
          </div>
        </div>

        {/* Pro 套餐：$12 划线 -> $9（WELCOME25 自动套用 75 折） */}
        <div className="fp-card fp-card-pro">
          <div className="fp-tier-head">
            <h3>{t.proPlanTitle}</h3>
            <span className="fp-promo-pill">WELCOME25 · 25% OFF</span>
          </div>
          <div className="fp-price-row">
            <div className="fp-price-val" style={{ fontSize: 34 }}>${proSale}</div>
            <span className="fp-price-strike">${proRegular}</span>
          </div>
          <p>
            {zh
              ? "一次买断 · 自动套用 WELCOME25 · 免登录直达收银台"
              : "One-time · WELCOME25 auto-applied · No sign-in needed before checkout"}
          </p>
          <ul className="fp-plan-bullets">
            <li>{zh ? "完整 5 页可编辑 Excel 工作簿，内置 27 套实时 IF 计价公式" : "Full 5-sheet editable Excel workbook with 27 live IF pricing formulas"}</li>
            <li>{zh ? "运行次数 × 步骤数扩展矩阵（500×3 至 40,000×10 步）" : "Runs × Steps cost matrix from 500×3 up to 40,000×10 steps"}</li>
            <li>{zh ? "全库 160 款工作流与 iPaaS 平台数据 + 安全采购评分表" : "All 160 automation platforms plus iPaaS security procurement scorecard"}</li>
            <li>{zh ? "云端保存自定义运行规模预算方案" : "Cloud-saved custom workflow run & step budget presets"}</li>
          </ul>
          <div className="fp-plan-foot">
            {account.active ? (
              <a className="fp-btn fp-btn-primary" href="/api/export/workbook">{t.exportFullCta}</a>
            ) : (
              <button type="button" className="fp-btn fp-btn-primary" disabled={busyPlan === "pro"} onClick={() => handleBuy("pro")}>
                {busyPlan === "pro"
                  ? (zh ? "正在前往结账..." : "Opening checkout...")
                  : (zh ? `买断 Pro 工作簿 ($${proSale})` : `Unlock Pro — $${proSale}`)}
              </button>
            )}
            <p className="fp-plan-guarantee">
              {zh
                ? "14 天全额退款保障 · 免登录直达结账"
                : "14-day refund guarantee · No sign-in needed before checkout"}
            </p>
          </div>
        </div>

        {/* Featured 套餐：$29 划线 -> $20.30（FOUNDER30 自动套用 7 折） */}
        <div className="fp-card">
          <div className="fp-tier-head">
            <h3>{t.featuredPlanTitle}</h3>
            <span className="fp-promo-pill">FOUNDER30 · 30% OFF</span>
          </div>
          <div className="fp-price-row">
            <div className="fp-price-val" style={{ fontSize: 34 }}>${featuredSale}</div>
            <span className="fp-price-strike">${featuredRegular}</span>
          </div>
          <p>
            {zh
              ? "一次买断 · 自动套用 FOUNDER30 · 免登录直接付款"
              : "One-time · FOUNDER30 auto-applied · No sign-in needed before checkout"}
          </p>
          <ul className="fp-plan-bullets">
            <li>{zh ? "48 小时人工加急审核并颁发官方核验标记" : "48-hour priority editorial review & verified vendor badge"}</li>
            <li>{zh ? "目录与分类页优先精选曝光，直达运维与自动化采购团队" : "Featured directory & category placement for B2B ops buyers"}</li>
            <li>{zh ? "永久官网直链与任务计费规则优先复核" : "Permanent official vendor link & priority pricing refresh"}</li>
          </ul>
          <div className="fp-plan-foot">
            {account.featuredActive ? (
              <a className="fp-btn fp-btn-ghost" href={localizePath("/submit", locale)}>
                {zh ? "已购优先精选 · 提交产品" : "Featured Active · Submit Tool"}
              </a>
            ) : (
              <button type="button" className="fp-btn fp-btn-ghost" disabled={busyPlan === "featured"} onClick={() => handleBuy("featured")}>
                {busyPlan === "featured"
                  ? (zh ? "正在前往结账..." : "Opening checkout...")
                  : (zh ? `开通优先精选 ($${featuredSale})` : `Get Featured — $${featuredSale}`)}
              </button>
            )}
            <p className="fp-plan-guarantee">
              {zh
                ? "14 天全额退款保障 · 48 小时 B2B 加急审核"
                : "14-day refund guarantee · 48-hour priority B2B review"}
            </p>
          </div>
        </div>
      </div>

      {/* 无边框纯底色 WindSeed 全站会员横幅 */}
      <section className="fp-allaccess">
        <div className="fp-allaccess-copy">
          <div className="fp-tier-head" style={{ justifyContent: "flex-start" }}>
            <span style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--fp-accent)" }}>
              {zh ? "WindSeed 全站通用会员" : "WindSeed All-Access Membership"}
            </span>
            <span className="fp-promo-pill" style={{ background: "var(--fp-surface)" }}>
              {zh ? "省 57% · WELCOME25" : "Save 57% · WELCOME25"}
            </span>
          </div>
          <h2>
            {zh
              ? "WindSeed All-Access Membership — $6.19/mo（年付结账套用 WELCOME25）"
              : "WindSeed All-Access Membership — $6.19/mo billed yearly with WELCOME25"}
          </h2>
          <p>
            {zh
              ? "原价 $99/yr · 省 57% · 一次解锁 128 款总价值 $2,548 的 Pro 产品，包含 FlowPintail Pro 及全线比价目录与商务工具。"
              : "$99/yr regular · Save 57% · unlocks 128 Pro products worth $2,548, including FlowPintail Pro and every WindSeed research directory."}
          </p>
        </div>
        <a className="fp-btn fp-btn-primary" href={allAccessUrl} target="_blank" rel="noopener noreferrer">
          {zh ? "查看全站会员 ($6.19/mo)" : "Get All-Access — $6.19/mo"}
        </a>
      </section>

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
  const [busy, setBusy] = useState(false);
  const zh = locale === "zh" || locale === "zh-tw";
  const allAccessUrl = `https://windseed.app/pricing?from=${PRODUCT_ID}`;

  // 导出页免前置登录直接发起结账
  async function unlock() {
    setMsg("");
    setBusy(true);
    trackEvent("checkout_started", "pro");
    const r = await startCheckout("pro");
    if (!r.ok && r.error) {
      setMsg(r.error);
      setBusy(false);
    }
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

      {/* 导出页解锁区展示准确折后价 $12 -> $9、WELCOME25 与 14 天退款保障 */}
      {!account.active && (
        <div className="fp-price-row" style={{ marginBottom: 14 }}>
          <span className="fp-promo-pill">WELCOME25 · 25% OFF</span>
          <strong className="fp-price-val" style={{ fontSize: 26 }}>$9</strong>
          <span className="fp-price-strike">$12</span>
          <span style={{ fontSize: 13, color: "var(--fp-muted)" }}>
            {zh
              ? "一次买断 · 免登录直达结账 · 14 天全额退款保障"
              : "One-time · No sign-in needed before checkout · 14-day refund guarantee"}
          </span>
        </div>
      )}

      <div className="fp-hero-ctas" style={{ marginBottom: 22 }}>
        <a className="fp-btn fp-btn-ghost" href={`/api/export/sample?runs=${runs}&steps=${steps}&cycle=${cycle}`} onClick={() => trackEvent("sample_download")}>{t.exportSampleCta}</a>
        {account.active ? (
          <a className="fp-btn fp-btn-primary" href={`/api/export/workbook?runs=${runs}&steps=${steps}&cycle=${cycle}`} onClick={() => trackEvent("export_download")}>{t.exportFullCta}</a>
        ) : (
          <>
            <button type="button" className="fp-btn fp-btn-primary" disabled={busy} onClick={unlock}>
              {busy
                ? (zh ? "正在前往结账..." : "Opening checkout...")
                : (zh ? "解锁完整工作簿 ($9)" : "Unlock Full Workbook — $9")}
            </button>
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

      {/* 导出页无边框纯底色 WindSeed 全站会员横幅 */}
      <section className="fp-allaccess">
        <div className="fp-allaccess-copy">
          <div className="fp-tier-head" style={{ justifyContent: "flex-start" }}>
            <span style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--fp-accent)" }}>
              {zh ? "WindSeed 全站通用会员" : "WindSeed All-Access Membership"}
            </span>
            <span className="fp-promo-pill" style={{ background: "var(--fp-surface)" }}>
              {zh ? "省 57% · WELCOME25" : "Save 57% · WELCOME25"}
            </span>
          </div>
          <h2>
            {zh
              ? "WindSeed All-Access Membership — $6.19/mo（年付结账套用 WELCOME25）"
              : "WindSeed All-Access Membership — $6.19/mo billed yearly with WELCOME25"}
          </h2>
          <p>
            {zh
              ? "原价 $99/yr · 省 57% · 一次解锁 128 款总价值 $2,548 的 Pro 产品，包含 FlowPintail Pro。"
              : "$99/yr regular · Save 57% · unlocks 128 Pro products worth $2,548, including FlowPintail Pro."}
          </p>
        </div>
        <a className="fp-btn fp-btn-primary" href={allAccessUrl} target="_blank" rel="noopener noreferrer">
          {zh ? "查看全站会员 ($6.19/mo)" : "Get All-Access — $6.19/mo"}
        </a>
      </section>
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
        {kind === "refund" && <><p>Pro Workbook ($12 regular, $9 with WELCOME25) and Featured Listing ($29 regular, $20.30 with FOUNDER30) payments are processed via Dodo Payments and covered by a 14-day refund guarantee.</p></>}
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
