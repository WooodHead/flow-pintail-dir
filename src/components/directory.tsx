import { useEffect, useMemo, useState } from "react";
import {
  estimateWorkflowCost,
  getBenchmarkStats,
  getLogoPath,
  getPreviewPath,
  itemBySlug,
  items,
  type BillingCycle,
  type BillingModel,
} from "../lib/catalog";
import { localizePath, type SiteLocale } from "../lib/i18n-prefix-seo";
import type { Messages } from "../lib/i18n";
import { formatMoney, formatTemplate, getBillingModelLabel, getCategoryLabel } from "../lib/labels";
import { trackEvent } from "../lib/telemetry";

interface DiscoveredRepo {
  slug: string; name: string; website: string; topic: string; stars: number; sourceUpdatedAt: string;
}

const RUN_PRESETS = [500, 2000, 10000, 50000];
const STEP_PRESETS = [3, 6, 10, 20];

const GUIDE_CARDS = [
  {
    slug: "workflow-automation-pricing-models-2026",
    titleEn: "Workflow Automation & iPaaS Pricing Models (2026)",
    titleZh: "2026 年工作流自动化四种定价模式拆解",
    summaryEn: "Breakdown of per-task, per-execution, compute-credit, and self-hosted OSS costs across 27 live-verified models.",
    summaryZh: "结合 27 套实价核验模型，系统拆解按任务、按执行、算力积分与开源自建费用结构。",
  },
  {
    slug: "tasks-vs-executions-multiplier-math",
    titleEn: "Tasks vs Executions: How Step Multipliers Inflate Bills",
    titleZh: "按任务与按执行计费：步骤倍率放大测算",
    summaryEn: "Exact math showing why 10-step workflows trigger 10x cost divergence across task vs execution vendors.",
    summaryZh: "定量对比 10 步流程在按任务扣费与按次执行之间的十倍级成本差距。",
  },
  {
    slug: "self-hosted-ipaas-n8n-activepieces-tco",
    titleEn: "Self-Hosted Automation TCO & License Guide",
    titleZh: "开源自建自动化成本与许可核查指南",
    summaryEn: "Compare Sustainable Use License (n8n), MIT core (Activepieces), Apache-2.0 (Node-RED, Kestra), and server costs.",
    summaryZh: "区分源码可用许可、MIT 核心与 Apache-2.0 协议，并核算自建托管预算。",
  },
  {
    slug: "workflow-automation-migration-rfp-checklist",
    titleEn: "Workflow Automation Migration & RFP Checklist",
    titleZh: "自动化平台选型招标与迁移核对清单",
    summaryEn: "Audit retry policies, secrets, Git sync, annual lock-ins, and internal budgeting sign-off.",
    summaryZh: "核对重试机制、密钥托管、版本管理、年付条款与内部预算要点。",
  },
];

export function DirectoryHome({ locale, t }: { locale: SiteLocale; t: Messages }) {
  const [runs, setRuns] = useState(2000);
  const [steps, setSteps] = useState(6);
  const [cycle, setCycle] = useState<BillingCycle>("annual");
  const [model, setModel] = useState<"all" | BillingModel>("all");
  const [query, setQuery] = useState("");
  const [pricedOnly, setPricedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<"benchmark" | "cost" | "name">("benchmark");
  const [selected, setSelected] = useState<string[]>([]);
  const [discovered, setDiscovered] = useState<DiscoveredRepo[]>([]);

  useEffect(() => {
    trackEvent("directory_visit");
    fetch("/api/discovery/items")
      .then((r) => (r.ok ? (r.json() as Promise<{ items?: DiscoveredRepo[] }>) : null))
      .then((d) => {
        if (d?.items) setDiscovered(d.items.slice(0, 6));
      })
      .catch(() => {});
  }, []);

  const stats = useMemo(() => getBenchmarkStats(runs, steps, cycle), [runs, steps, cycle]);
  const totalTasks = runs * steps;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = items.filter((item) => {
      if (model !== "all" && item.billingModel !== model) return false;
      if (pricedOnly && !item.priced) return false;
      if (q) {
        const hay = `${item.name} ${item.category} ${item.summary} ${item.slug}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    if (sortBy === "name") return [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sortBy === "cost") {
      return [...list].sort((a, b) => {
        const ea = estimateWorkflowCost(a, runs, steps, cycle).monthlyUsd;
        const eb = estimateWorkflowCost(b, runs, steps, cycle).monthlyUsd;
        if (ea === null && eb === null) return a.name.localeCompare(b.name);
        if (ea === null) return 1;
        if (eb === null) return -1;
        return ea - eb;
      });
    }
    return list;
  }, [model, pricedOnly, query, sortBy, runs, steps, cycle]);

  function toggleCompare(slug: string) {
    setSelected((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug);
      if (prev.length >= 3) return prev;
      trackEvent("compare_added", slug);
      return [...prev, slug];
    });
  }

  function openCompare() {
    if (selected.length < 2) return;
    trackEvent("compare_opened", selected.join(","));
    window.location.href = localizePath(`/compare?tools=${encodeURIComponent(selected.join(","))}`, locale);
  }

  const compareHref =
    selected.length >= 2
      ? localizePath(`/compare?tools=${encodeURIComponent(selected.join(","))}`, locale)
      : localizePath("/compare", locale);
  const sampleHref = `/api/export/sample?runs=${runs}&steps=${steps}&cycle=${cycle}`;
  const isZh = locale === "zh" || locale === "zh-tw";

  return (
    <main>
      <section className="fp-hero">
        <div className="fp-wrap">
          <div className="fp-hero-top">
            <div>
              <span className="fp-eyebrow">{t.heroEyebrow}</span>
              <h1>{t.heroTitle}</h1>
              <p className="fp-hero-lead">{t.heroLead}</p>
            </div>
            <div className="fp-hero-cta-col">
              <div className="fp-hero-ctas">
                <a className="fp-btn fp-btn-primary" href={sampleHref} onClick={() => trackEvent("sample_download")}>
                  {t.heroPrimaryCta}
                </a>
                <a className="fp-btn fp-btn-ghost" href={compareHref}>
                  {t.heroSecondaryCta}
                </a>
              </div>
              <p className="fp-hero-note">{t.heroFootnote}</p>
            </div>
          </div>

          <section className="fp-strip" aria-label={t.calcRunsLabel}>
            <div className="fp-strip-controls">
              <div className="fp-control-block">
                <span className="fp-control-label">{t.calcRunsLabel}</span>
                <div className="fp-pill-row">
                  {RUN_PRESETS.map((r) => (
                    <button
                      key={r}
                      type="button"
                      className="fp-pill"
                      data-active={runs === r}
                      onClick={() => { setRuns(r); trackEvent("budget_changed", `runs-${r}`); }}
                    >
                      {r >= 1000 ? `${r / 1000}k` : r}
                    </button>
                  ))}
                </div>
              </div>

              <div className="fp-control-block">
                <span className="fp-control-label">{t.calcStepsLabel}</span>
                <div className="fp-pill-row">
                  {STEP_PRESETS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      className="fp-pill"
                      data-active={steps === s}
                      onClick={() => { setSteps(s); trackEvent("budget_changed", `steps-${s}`); }}
                    >
                      {s} {t.stepsUnit}
                    </button>
                  ))}
                </div>
              </div>

              <div className="fp-control-block">
                <span className="fp-control-label">{t.calcCycleLabel}</span>
                <div className="fp-pill-row">
                  {(["annual", "monthly"] as BillingCycle[]).map((cy) => (
                    <button
                      key={cy}
                      type="button"
                      className="fp-pill"
                      data-active={cycle === cy}
                      onClick={() => { setCycle(cy); trackEvent("budget_changed", cy); }}
                    >
                      {cy === "annual" ? t.cycleAnnual : t.cycleMonthly}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="fp-strip-readout">
              <div>
                <span className="fp-metric-label">{t.calcTasksTotal}</span>
                <span className="fp-metric-val">{totalTasks.toLocaleString("en-US")}</span>
                <span className="fp-metric-sub"><span className="fp-metric-badge">{steps}× {t.calcMultiplierLabel}</span></span>
              </div>
              <div>
                <span className="fp-metric-label">{t.calcExecTotal}</span>
                <span className="fp-metric-val">{runs.toLocaleString("en-US")}</span>
                <span className="fp-metric-sub">{t.runsUnit}</span>
              </div>
              <div>
                <span className="fp-metric-label">{t.calcLowestLabel}</span>
                <span className="fp-metric-val">{stats.lowestCost !== null ? `${formatMoney(stats.lowestCost)}${t.perMonth}` : "—"}</span>
                <span className="fp-metric-sub">{stats.lowestTool?.name ?? "—"}</span>
              </div>
              <div>
                <span className="fp-metric-label">{t.calcMedianLabel}</span>
                <span className="fp-metric-val">{stats.medianCost !== null ? `${formatMoney(stats.medianCost)}${t.perMonth}` : "—"}</span>
                <span className="fp-metric-sub">{runs.toLocaleString("en-US")} × {steps}</span>
              </div>
            </div>
          </section>
        </div>
      </section>

      <section className="fp-wrap fp-controls" id="directory">
        <div className="fp-tabs" role="tablist" aria-label={t.navDirectory}>
          {([
            ["all", t.modelAll],
            ["per-task", t.modelTask],
            ["per-execution", t.modelExecution],
            ["compute-credit", t.modelCredit],
            ["self-hosted-oss", t.modelOss],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={model === key}
              className="fp-tab"
              data-active={model === key}
              onClick={() => setModel(key)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="fp-toolbar">
          <input
            type="search"
            className="fp-search"
            value={query}
            placeholder={t.searchPlaceholder}
            onChange={(e) => {
              setQuery(e.target.value);
              if (e.target.value.length === 3) trackEvent("search_used", e.target.value.slice(0, 24));
            }}
            aria-label={t.searchPlaceholder}
          />
          <select className="fp-select" value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)} aria-label={t.sortBenchmark}>
            <option value="benchmark">{t.sortBenchmark}</option>
            <option value="cost">{t.sortCostAsc}</option>
            <option value="name">{t.sortNameAsc}</option>
          </select>
          <label className="fp-check">
            <input type="checkbox" checked={pricedOnly} onChange={(e) => setPricedOnly(e.target.checked)} />
            <span>{t.pricedOnly}</span>
          </label>
        </div>

        <p className="fp-count">
          {formatTemplate(t.showingCount, { shown: filtered.length, total: items.length })} · {t.verifiedDate}
        </p>
      </section>

      <section className="fp-wrap">
        {filtered.length === 0 ? (
          <div className="fp-card">
            <p>{t.noResults}</p>
            <div>
              <button type="button" className="fp-btn fp-btn-ghost fp-btn-sm" onClick={() => { setQuery(""); setModel("all"); setPricedOnly(false); }}>
                {t.resetFilters}
              </button>
            </div>
          </div>
        ) : (
          <div className="fp-list">
            {filtered.map((item) => {
              const est = estimateWorkflowCost(item, runs, steps, cycle);
              const isSelected = selected.includes(item.slug);
              const toolHref = localizePath(`/tools/${item.slug}`, locale);
              return (
                <article key={item.slug} className="fp-row">
                  <a href={toolHref} aria-label={item.name} onClick={() => trackEvent("tool_opened", item.slug)}>
                    <img className="fp-thumb" src={getPreviewPath(item)} alt={`${item.name} preview`} width={112} height={70} loading="lazy" />
                  </a>

                  <div className="fp-row-main">
                    <div className="fp-row-title-line">
                      <img className="fp-logo" src={getLogoPath(item)} alt={`${item.name} logo`} width={24} height={24} loading="lazy" />
                      <a className="fp-row-name" href={toolHref} onClick={() => trackEvent("tool_opened", item.slug)}>{item.name}</a>
                      <span className="fp-row-tag">{getBillingModelLabel(item.billingModel, t)}</span>
                    </div>
                    <p className="fp-row-summary">{item.summary}</p>
                    <div className="fp-row-meta">
                      <span>{getCategoryLabel(item.categoryKey, item.category, locale)}</span>
                      {item.ossLicense && <span>{item.ossLicense}</span>}
                      {item.freeTierSummary && <span>{t.freeTierPrefix} {item.freeTierSummary}</span>}
                    </div>
                  </div>

                  <div className="fp-row-cost">
                    <span className="fp-price-val">
                      {est.monthlyUsd !== null ? `${formatMoney(est.monthlyUsd)}${t.perMonth}` : t.quoteLabel}
                    </span>
                    <span className="fp-price-sub">{est.monthlyUsd !== null ? est.consumedLabel : est.overCap ? est.tierLabel : item.priceLabel}</span>
                  </div>

                  <div className="fp-row-actions">
                    <button
                      type="button"
                      className={`fp-btn fp-btn-sm ${isSelected ? "fp-btn-primary" : "fp-btn-ghost"}`}
                      aria-pressed={isSelected}
                      onClick={() => toggleCompare(item.slug)}
                    >
                      {isSelected ? t.compared : t.compare}
                    </button>
                    <a className="fp-btn fp-btn-ghost fp-btn-sm" href={toolHref}>{t.viewDetails}</a>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="fp-band">
        <div className="fp-wrap">
          <div className="fp-section-head">
            <div>
              <h2>{t.ossRadarTitle}</h2>
              <p>{t.ossRadarLead}</p>
            </div>
            <a className="fp-btn fp-btn-ghost fp-btn-sm" href={localizePath("/budget", locale)}>{t.navBudget}</a>
          </div>
          {discovered.length === 0 ? (
            <p className="fp-lead">{t.ossRadarEmpty}</p>
          ) : (
            <div className="fp-oss-list">
              {discovered.map((repo) => (
                <div key={repo.slug} className="fp-card-flat">
                  <div className="fp-row-meta">
                    <span className="fp-num">{repo.stars.toLocaleString("en-US")} {t.ossStars}</span>
                    <span>{repo.topic}</span>
                  </div>
                  <h3 style={{ fontSize: 17 }}>
                    <a href={repo.website} target="_blank" rel="noopener noreferrer">{repo.name}</a>
                  </h3>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="fp-band-plain">
        <div className="fp-wrap">
          <div className="fp-section-head">
            <div>
              <h2>{t.guidesBandTitle}</h2>
              <p>{t.guidesBandLead}</p>
            </div>
            <a className="fp-btn fp-btn-ghost fp-btn-sm" href={localizePath("/guides", locale)}>{t.guideBack}</a>
          </div>
          <div className="fp-guide-grid">
            {GUIDE_CARDS.map((g) => (
              <div key={g.slug} className="fp-card">
                <h3>{isZh ? g.titleZh : g.titleEn}</h3>
                <p>{isZh ? g.summaryZh : g.summaryEn}</p>
                <div style={{ marginTop: "auto", paddingTop: 6 }}>
                  <a className="fp-btn fp-btn-ghost fp-btn-sm" href={localizePath(`/guides/${g.slug}`, locale)}>{t.readGuide}</a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {selected.length > 0 && (
        <div className="fp-compare-bar" role="region" aria-label={t.navCompare}>
          <span className="fp-compare-names">{selected.map((s) => itemBySlug.get(s)?.name ?? s).join(" · ")}</span>
          <button type="button" className="fp-compare-clear" onClick={() => setSelected([])}>{t.clearSelection}</button>
          <button type="button" className="fp-btn fp-btn-primary fp-btn-sm" disabled={selected.length < 2} onClick={openCompare}>
            {`${t.compare} (${selected.length})`}
          </button>
        </div>
      )}
    </main>
  );
}
