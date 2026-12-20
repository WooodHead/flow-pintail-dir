import { useEffect, useState } from "react";
import { budgetScenarios, comparePairs, guides } from "../data/collections";
import {
  estimateWorkflowCost,
  getLogoPath,
  getPreviewPath,
  itemBySlug,
  pricedItems,
  type BillingCycle,
  type WorkflowTool,
} from "../lib/catalog";
import { localizePath, type SiteLocale } from "../lib/i18n-prefix-seo";
import type { Messages } from "../lib/i18n";
import { formatMoney, getBillingModelLabel, getCategoryLabel } from "../lib/labels";
import { trackEvent } from "../lib/telemetry";

interface GuideDoc {
  title: string;
  summary: string;
  published: string;
  readMinutes: number;
  sections: Array<{ heading: string; paragraphs: string[]; bullets?: string[] }>;
  tables: Array<{ title: string; headers: string[]; rows: string[][] }>;
  faqs: Array<{ question: string; answer: string }>;
  sources: Array<{ label: string; url: string }>;
}

const guideLoaders: Record<string, () => Promise<GuideDoc>> = {
  "workflow-automation-pricing-models-2026:en": () => import("../data/guides/workflow-automation-pricing-models-2026.en.json").then((m) => m.default as GuideDoc),
  "workflow-automation-pricing-models-2026:zh": () => import("../data/guides/workflow-automation-pricing-models-2026.zh.json").then((m) => m.default as GuideDoc),
  "tasks-vs-executions-multiplier-math:en": () => import("../data/guides/tasks-vs-executions-multiplier-math.en.json").then((m) => m.default as GuideDoc),
  "tasks-vs-executions-multiplier-math:zh": () => import("../data/guides/tasks-vs-executions-multiplier-math.zh.json").then((m) => m.default as GuideDoc),
  "self-hosted-ipaas-n8n-activepieces-tco:en": () => import("../data/guides/self-hosted-ipaas-n8n-activepieces-tco.en.json").then((m) => m.default as GuideDoc),
  "self-hosted-ipaas-n8n-activepieces-tco:zh": () => import("../data/guides/self-hosted-ipaas-n8n-activepieces-tco.zh.json").then((m) => m.default as GuideDoc),
  "workflow-automation-migration-rfp-checklist:en": () => import("../data/guides/workflow-automation-migration-rfp-checklist.en.json").then((m) => m.default as GuideDoc),
  "workflow-automation-migration-rfp-checklist:zh": () => import("../data/guides/workflow-automation-migration-rfp-checklist.zh.json").then((m) => m.default as GuideDoc),
};

export function ToolDetailView({ slug, locale, t }: { slug: string; locale: SiteLocale; t: Messages }) {
  const tool = itemBySlug.get(slug);
  if (!tool) return null;
  const related = comparePairs.filter((p) => p.a === slug || p.b === slug).slice(0, 6);
  const matrix = [[500, 3], [2000, 6], [10000, 10], [40000, 10]];
  const isZh = locale === "zh" || locale === "zh-tw";

  return (
    <main className="fp-wrap fp-page">
      <p style={{ margin: "0 0 18px" }}><a href={localizePath("/", locale)}>← {t.toolBack}</a></p>

      <div className="fp-tool-hero">
        <div>
          <div className="fp-row-title-line" style={{ marginBottom: 12 }}>
            <img className="fp-logo" src={getLogoPath(tool)} alt={`${tool.name} logo`} width={44} height={44} style={{ width: 44, height: 44 }} />
            <div>
              <h1>{tool.name}</h1>
              <div className="fp-row-meta">
                <span>{getCategoryLabel(tool.categoryKey, tool.category, locale)}</span>
                <span>{getBillingModelLabel(tool.billingModel, t)}</span>
                <span>{t.verifiedDate}</span>
              </div>
            </div>
          </div>

          <p className="fp-lead">{tool.summary}</p>
          <div className="fp-hero-ctas">
            <a className="fp-btn fp-btn-primary" href={tool.website} target="_blank" rel="noopener noreferrer">{t.visitSite}</a>
            <a className="fp-btn fp-btn-ghost" href={tool.pricingUrl} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent("price_opened", tool.slug)}>{t.viewPricing}</a>
            <a className="fp-btn fp-btn-ghost" href={localizePath("/submit", locale)}>{t.claimHeading}</a>
          </div>

          <div className="fp-card" style={{ marginTop: 22 }}>
            <h3>{t.toolPricingNote}</h3>
            <p><strong className="fp-num">{tool.priceLabel}</strong>{tool.planName ? ` · ${tool.planName}` : ""}</p>
            <p>{tool.note || t.legalDisclaimer}</p>
            {tool.freeTierSummary && <p>{t.freeTierPrefix} {tool.freeTierSummary}</p>}
          </div>
        </div>
        <img className="fp-tool-preview" src={getPreviewPath(tool)} alt={`${tool.name} live preview`} />
      </div>

      {tool.priced && tool.pricing && (
        <section style={{ marginBottom: 34 }}>
          <h2 style={{ fontSize: 22, marginBottom: 12 }}>{t.toolMatrixTitle}</h2>
          <div className="fp-table-wrap">
            <table className="fp-table">
              <thead>
                <tr><th>Volume</th><th>{t.cycleAnnual} ({t.perMonth})</th><th>{t.cycleMonthly} ({t.perMonth})</th><th>Metered load</th><th>Tier</th></tr>
              </thead>
              <tbody>
                {matrix.map(([r, s]) => {
                  const ea = estimateWorkflowCost(tool, r, s, "annual");
                  const em = estimateWorkflowCost(tool, r, s, "monthly");
                  return (
                    <tr key={`${r}-${s}`}>
                      <td className="fp-num">{r.toLocaleString("en-US")} runs × {s} steps</td>
                      <td className="fp-num">{formatMoney(ea.monthlyUsd)}</td>
                      <td className="fp-num">{formatMoney(em.monthlyUsd)}</td>
                      <td className="fp-num">{ea.consumedLabel}</td>
                      <td>{ea.tierLabel}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section style={{ marginBottom: 30 }}>
          <h2 style={{ fontSize: 22, marginBottom: 12 }}>{t.toolRelatedPairs}</h2>
          <div className="fp-pair-grid">
            {related.map((p) => (
              <a key={p.slug} className="fp-card" href={localizePath(`/compare/${p.slug}`, locale)}>
                <h3>{isZh ? p.titleZh : p.titleEn}</h3>
                <p>{isZh ? p.angleZh : p.angleEn}</p>
              </a>
            ))}
          </div>
        </section>
      )}
      <p className="fp-notice">{t.legalDisclaimer}</p>
    </main>
  );
}

export function CompareView({ pairSlug, locale, t }: { pairSlug?: string; locale: SiteLocale; t: Messages }) {
  const isZh = locale === "zh" || locale === "zh-tw";
  const [runs, setRuns] = useState(2000);
  const [steps, setSteps] = useState(6);
  const [cycle, setCycle] = useState<BillingCycle>("annual");

  const pair = pairSlug ? comparePairs.find((p) => p.slug === pairSlug) : undefined;
  const queryTools = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("tools") : null;
  const activeSlugs = pair
    ? [pair.a, pair.b]
    : queryTools
      ? queryTools.split(",").filter((s) => itemBySlug.has(s)).slice(0, 3)
      : ["zapier", "n8n", "activepieces"];
  const activeTools = activeSlugs.map((s) => itemBySlug.get(s)!).filter(Boolean) as WorkflowTool[];

  return (
    <main className="fp-wrap fp-page">
      <h1>{pair ? (isZh ? pair.titleZh : pair.titleEn) : t.compareTitle}</h1>
      <p className="fp-lead">{pair ? (isZh ? pair.angleZh : pair.angleEn) : t.compareLead}</p>

      <div className="fp-toolbar" style={{ marginBottom: 20 }}>
        <label className="fp-check">
          <span>{t.calcRunsLabel}:</span>
          <select className="fp-select" value={runs} onChange={(e) => setRuns(Number(e.target.value))}>
            {[500, 2000, 5000, 10000, 40000].map((r) => <option key={r} value={r}>{r.toLocaleString("en-US")}</option>)}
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
          <select className="fp-select" value={cycle} onChange={(e) => setCycle(e.target.value as BillingCycle)}>
            <option value="annual">{t.cycleAnnual}</option>
            <option value="monthly">{t.cycleMonthly}</option>
          </select>
        </label>
      </div>

      {activeTools.length > 0 ? (
        <div className="fp-table-wrap" style={{ marginBottom: 38 }}>
          <table className="fp-table">
            <thead>
              <tr>
                <th>Field</th>
                {activeTools.map((tool) => <th key={tool.slug}><a href={localizePath(`/tools/${tool.slug}`, locale)}>{tool.name}</a></th>)}
              </tr>
            </thead>
            <tbody>
              <tr><td>Billing model</td>{activeTools.map((tool) => <td key={tool.slug}>{getBillingModelLabel(tool.billingModel, t)}</td>)}</tr>
              <tr><td>Published rate</td>{activeTools.map((tool) => <td key={tool.slug} className="fp-num">{tool.priceLabel}</td>)}</tr>
              <tr>
                <td>Est. cost ({runs.toLocaleString("en-US")}×{steps})</td>
                {activeTools.map((tool) => {
                  const est = estimateWorkflowCost(tool, runs, steps, cycle);
                  return <td key={tool.slug} className="fp-num" style={{ fontWeight: 700 }}>{est.monthlyUsd !== null ? `${formatMoney(est.monthlyUsd)}${t.perMonth}` : t.quoteLabel}</td>;
                })}
              </tr>
              <tr><td>Consumed load</td>{activeTools.map((tool) => <td key={tool.slug} className="fp-num">{estimateWorkflowCost(tool, runs, steps, cycle).consumedLabel}</td>)}</tr>
              <tr><td>Free tier</td>{activeTools.map((tool) => <td key={tool.slug}>{tool.freeTierSummary || "—"}</td>)}</tr>
              <tr><td>Notes</td>{activeTools.map((tool) => <td key={tool.slug}>{tool.note || tool.summary}</td>)}</tr>
            </tbody>
          </table>
        </div>
      ) : (
        <p className="fp-notice">{t.compareEmptyHint}</p>
      )}

      <h2 style={{ fontSize: 24, marginBottom: 14 }}>{t.comparePairsTitle}</h2>
      <div className="fp-pair-grid">
        {comparePairs.map((p) => (
          <a key={p.slug} className="fp-card" href={localizePath(`/compare/${p.slug}`, locale)}>
            <h3>{isZh ? p.titleZh : p.titleEn}</h3>
            <p>{isZh ? p.angleZh : p.angleEn}</p>
          </a>
        ))}
      </div>
    </main>
  );
}

export function BudgetView({ scenarioSlug, locale, t }: { scenarioSlug?: string; locale: SiteLocale; t: Messages }) {
  const isZh = locale === "zh" || locale === "zh-tw";
  const sc = scenarioSlug ? budgetScenarios.find((s) => s.slug === scenarioSlug) : undefined;
  const runs = sc?.runsPerMonth ?? 2000;
  const steps = sc?.stepsPerRun ?? 6;
  const cycle = sc?.cycle ?? "annual";
  const [saveMsg, setSaveMsg] = useState("");

  const ranked = pricedItems
    .map((item) => ({ item, est: estimateWorkflowCost(item, runs, steps, cycle) }))
    .filter((x) => !sc || sc.focusSlugs.includes(x.item.slug) || x.est.monthlyUsd !== null)
    .sort((a, b) => (a.est.monthlyUsd ?? 999999) - (b.est.monthlyUsd ?? 999999));

  async function saveScenario() {
    setSaveMsg("");
    const res = await fetch("/api/presets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        label: sc ? sc.titleEn : `${runs} runs x ${steps} steps`,
        runsPerMonth: runs,
        stepsPerRun: steps,
        billingCycle: cycle,
        slugs: (sc?.focusSlugs ?? ["zapier", "n8n", "activepieces"]).slice(0, 3),
      }),
    });
    if (res.ok) {
      setSaveMsg(t.budgetSavedOk);
      trackEvent("budget_saved", sc?.slug ?? "custom");
    } else {
      setSaveMsg(t.budgetUnlockHint);
    }
  }

  return (
    <main className="fp-wrap fp-page">
      <h1>{sc ? (isZh ? sc.titleZh : sc.titleEn) : t.budgetTitle}</h1>
      <p className="fp-lead">{sc ? (isZh ? sc.summaryZh : sc.summaryEn) : t.budgetLead}</p>

      <div className="fp-hero-ctas" style={{ marginBottom: 22 }}>
        <a className="fp-btn fp-btn-primary" href={`/api/export/sample?runs=${runs}&steps=${steps}&cycle=${cycle}`}>{t.exportSampleCta}</a>
        <button type="button" className="fp-btn fp-btn-ghost" onClick={saveScenario}>{t.budgetSaveBtn}</button>
      </div>
      {saveMsg && <p className="fp-notice" style={{ marginBottom: 20 }}>{saveMsg}</p>}

      {sc && (
        <div className="fp-table-wrap" style={{ marginBottom: 36 }}>
          <table className="fp-table">
            <thead><tr><th>Vendor</th><th>Model</th><th>Monthly ({runs.toLocaleString("en-US")}×{steps})</th><th>Consumed</th><th>Tier</th></tr></thead>
            <tbody>
              {ranked.slice(0, 14).map(({ item, est }) => (
                <tr key={item.slug}>
                  <td><a href={localizePath(`/tools/${item.slug}`, locale)}>{item.name}</a></td>
                  <td>{getBillingModelLabel(item.billingModel, t)}</td>
                  <td className="fp-num">{formatMoney(est.monthlyUsd)}</td>
                  <td className="fp-num">{est.consumedLabel}</td>
                  <td>{est.tierLabel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="fp-pair-grid">
        {budgetScenarios.map((s) => (
          <a key={s.slug} className="fp-card" href={localizePath(`/budget/${s.slug}`, locale)}>
            <span className="fp-row-tag">{s.runsPerMonth.toLocaleString("en-US")} × {s.stepsPerRun} {t.stepsUnit}</span>
            <h3>{isZh ? s.titleZh : s.titleEn}</h3>
            <p>{isZh ? s.summaryZh : s.summaryEn}</p>
          </a>
        ))}
      </div>
    </main>
  );
}

export function GuidesView({ guideSlug, locale, t }: { guideSlug?: string; locale: SiteLocale; t: Messages }) {
  const isZh = locale === "zh" || locale === "zh-tw";
  const [doc, setDoc] = useState<GuideDoc | null>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    if (!guideSlug) return;
    const loader = guideLoaders[`${guideSlug}:${isZh ? "zh" : "en"}`] || guideLoaders[`${guideSlug}:en`];
    if (!loader) { setMissing(true); return; }
    loader().then((d) => { setDoc(d); setMissing(false); }).catch(() => setMissing(true));
  }, [guideSlug, isZh]);

  if (!guideSlug) {
    return (
      <main className="fp-wrap fp-page">
        <h1>{t.guidesTitle}</h1>
        <p className="fp-lead">{t.guidesLead}</p>
        <div className="fp-guide-grid">
          {guides.map((g) => (
            <a key={g.slug} className="fp-card" href={localizePath(`/guides/${g.slug}`, locale)}>
              <span className="fp-row-tag">{g.published} · {g.readMinutes} min</span>
              <h3>{isZh ? g.titleZh : g.titleEn}</h3>
              <p>{isZh ? g.summaryZh : g.summaryEn}</p>
            </a>
          ))}
        </div>
      </main>
    );
  }
  if (missing) return <main className="fp-wrap fp-page"><h1>{t.notFoundTitle}</h1><a className="fp-btn fp-btn-primary" href={localizePath("/guides", locale)}>{t.guideBack}</a></main>;
  if (!doc) return <main className="fp-wrap fp-page"><p className="fp-lead">{t.loadingLabel}</p></main>;

  return (
    <main className="fp-wrap fp-page">
      <p style={{ margin: "0 0 18px" }}><a href={localizePath("/guides", locale)}>← {t.guideBack}</a></p>
      <article className="fp-article">
        <span className="fp-row-tag">{doc.published} · {doc.readMinutes} min</span>
        <h1>{doc.title}</h1>
        <p className="fp-lead">{doc.summary}</p>
        <p className="fp-notice">{t.guideDisclaimer}</p>
        {doc.sections.map((sec) => (
          <section key={sec.heading}>
            <h2>{sec.heading}</h2>
            {sec.paragraphs.map((p, i) => <p key={i} style={{ marginTop: 10 }}>{p}</p>)}
            {sec.bullets && <ul style={{ marginTop: 10 }}>{sec.bullets.map((b, i) => <li key={i}>{b}</li>)}</ul>}
          </section>
        ))}
        {doc.tables.map((tbl) => (
          <section key={tbl.title}>
            <h2 style={{ marginBottom: 10 }}>{tbl.title}</h2>
            <div className="fp-table-wrap">
              <table className="fp-table">
                <thead><tr>{tbl.headers.map((h) => <th key={h}>{h}</th>)}</tr></thead>
                <tbody>{tbl.rows.map((r, ri) => <tr key={ri}>{r.map((cell, ci) => <td key={ci}>{cell}</td>)}</tr>)}</tbody>
              </table>
            </div>
          </section>
        ))}
        <section>
          <h2>{t.guideFaqTitle}</h2>
          {doc.faqs.map((faq) => (
            <div key={faq.question} style={{ marginTop: 14 }}>
              <h3 style={{ fontSize: 18, marginBottom: 4 }}>{faq.question}</h3>
              <p>{faq.answer}</p>
            </div>
          ))}
        </section>
        <section>
          <h2>{t.guideSourcesTitle}</h2>
          <ul>{doc.sources.map((src) => <li key={src.url}><a href={src.url} target="_blank" rel="noopener noreferrer">{src.label}</a></li>)}</ul>
        </section>
      </article>
    </main>
  );
}
