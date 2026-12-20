import rawCatalog from "../data/catalog.json";

export type BillingModel = "per-task" | "per-execution" | "compute-credit" | "self-hosted-oss";
export type BillingCycle = "annual" | "monthly";

export interface UnitTier { maxUnits: number; monthly: number; monthlyList?: number }
export interface ExecTier { maxRuns: number; monthly: number; monthlyList?: number }
export interface RuntimeTier { maxHours: number; monthly: number }

export interface ToolPricing {
  billingModel: BillingModel;
  priceLabel: string;
  planName: string;
  pricingUrl: string;
  annualDiscountPct: number;
  hasPublishedMonthly: boolean;
  note: string;
  freeTierSummary: string;
  ossLicense?: string;
  githubStars?: number;
  taskTiers?: UnitTier[];
  overagePerUnit?: number;
  overageStartUnits?: number;
  annualFreeMonths?: number;
  unitPack?: { freeUnits?: number; baseMonthly: number; includedUnits: number; packSize: number; packCost: number };
  executionTiers?: ExecTier[];
  basePlusRun?: { baseMonthly: number; perRun: number; freeRuns: number };
  creditRules?: { baseAnnual: number; baseMonthly: number; includedCredits: number; creditPerRun: number; creditPerStep: number; overagePerCredit: number };
  cpuSecRate?: { freeSec: number; secPerStep: number; pricePerSec: number };
  runtimeHoursTiers?: RuntimeTier[];
  flatMonthly?: number;
}

export interface WorkflowTool {
  slug: string;
  name: string;
  category: string;
  categoryKey: string;
  website: string;
  pricingUrl: string;
  summary: string;
  billingModel: BillingModel;
  priced: boolean;
  priceLabel: string;
  planName: string;
  freeTierSummary: string;
  note: string;
  sourceChecked: string;
  logo: string;
  preview: string;
  pricing?: ToolPricing;
  ossLicense?: string;
  githubStars?: number;
}

export interface CostEstimate {
  monthlyUsd: number | null;
  annualUsd: number | null;
  consumedLabel: string;
  tierLabel: string;
  overCap: boolean;
}

const DEFAULT_CHECKED = "2026-12-20";
const DEFAULT_PRICE_LABEL = "Quote / check vendor";
const CATEGORY_NAMES: Record<string, string> = {
  "no-code-automation": "No-code automation",
  "execution-oss": "Execution & OSS",
  "developer-automation": "Developer automation",
  "ai-workflow": "AI workflow builders",
  "enterprise-ipaas": "Enterprise iPaaS",
  "embedded-ipaas": "Embedded iPaaS",
  "webhook-glue": "Webhook & API glue",
  "data-sheet-sync": "Data & sheet sync",
  "browser-rpa": "Browser & RPA",
  "wordpress-automation": "WordPress automation",
  "workspace-automation": "Workspace automation",
};

export const items = (rawCatalog as Array<Partial<WorkflowTool> & Pick<WorkflowTool, "slug" | "name" | "categoryKey" | "website" | "summary">>).map((raw): WorkflowTool => ({
  ...raw,
  category: raw.category ?? CATEGORY_NAMES[raw.categoryKey] ?? "No-code automation",
  billingModel: raw.billingModel ?? "per-task",
  priced: Boolean(raw.priced && raw.pricing),
  pricingUrl: raw.pricingUrl ?? raw.website,
  priceLabel: raw.priceLabel ?? DEFAULT_PRICE_LABEL,
  planName: raw.planName ?? "",
  freeTierSummary: raw.freeTierSummary ?? "",
  note: raw.note ?? "",
  sourceChecked: raw.sourceChecked ?? DEFAULT_CHECKED,
  logo: raw.logo ?? `/media/items/logos/${raw.slug}.png`,
  preview: raw.preview ?? `/media/items/previews/${raw.slug}.jpg`,
}));

export const pricedItems = items.filter((item) => item.priced && item.pricing);
export const itemBySlug = new Map(items.map((item) => [item.slug, item]));

export function getLogoPath(item: Pick<WorkflowTool, "logo" | "slug">): string {
  return item.logo || `/media/items/logos/${item.slug}.png`;
}

export function getPreviewPath(item: Pick<WorkflowTool, "preview" | "slug">): string {
  return item.preview || `/media/items/previews/${item.slug}.jpg`;
}

function applyCycle(annualRate: number, explicitMonthly: number | undefined, discountPct: number, cycle: BillingCycle): number {
  if (cycle === "annual") return Math.round(annualRate * 100) / 100;
  if (explicitMonthly !== undefined) return Math.round(explicitMonthly * 100) / 100;
  if (discountPct > 0) return Math.round((annualRate / (1 - discountPct / 100)) * 100) / 100;
  return Math.round(annualRate * 100) / 100;
}

export function estimateWorkflowCost(
  tool: WorkflowTool,
  runsRaw: number,
  stepsRaw: number,
  cycle: BillingCycle = "annual",
): CostEstimate {
  const runs = Math.max(100, Math.min(500000, Math.round(runsRaw || 2000)));
  const steps = Math.max(1, Math.min(100, Math.round(stepsRaw || 6)));
  const tasks = runs * steps;
  const p = tool.pricing;

  if (!p) {
    return { monthlyUsd: null, annualUsd: null, consumedLabel: "—", tierLabel: "Quote required", overCap: false };
  }
  if (p.billingModel === "self-hosted-oss") {
    return { monthlyUsd: 0, annualUsd: 0, consumedLabel: `${runs.toLocaleString("en-US")} runs`, tierLabel: p.ossLicense || "Self-hosted", overCap: false };
  }
  if (p.taskTiers) {
    const hit = p.taskTiers.find((t) => tasks <= t.maxUnits);
    if (!hit) {
      if (p.overagePerUnit && p.overageStartUnits !== undefined) {
        const base = p.taskTiers[1]?.monthly ?? p.taskTiers[p.taskTiers.length - 1].monthly;
        const extra = Math.max(0, tasks - p.overageStartUnits);
        const monthly = Math.round((base + extra * p.overagePerUnit) * 100) / 100;
        const adj = p.annualFreeMonths && cycle === "annual" ? Math.round((monthly * (12 - p.annualFreeMonths) / 12) * 100) / 100 : monthly;
        return { monthlyUsd: adj, annualUsd: Math.round(adj * 12 * 100) / 100, consumedLabel: `${tasks.toLocaleString("en-US")} tasks`, tierLabel: "Base + credit overage", overCap: false };
      }
      const cap = p.taskTiers[p.taskTiers.length - 1].maxUnits;
      return { monthlyUsd: null, annualUsd: null, consumedLabel: `${tasks.toLocaleString("en-US")} tasks`, tierLabel: `>${cap.toLocaleString("en-US")} tasks (custom)`, overCap: true };
    }
    const monthly = hit.monthly === 0 ? 0 : applyCycle(hit.monthly, hit.monthlyList, p.annualDiscountPct, cycle);
    return { monthlyUsd: monthly, annualUsd: Math.round(monthly * 12 * 100) / 100, consumedLabel: `${tasks.toLocaleString("en-US")} tasks`, tierLabel: hit.monthly === 0 ? "Free tier" : `≤${hit.maxUnits.toLocaleString("en-US")} units`, overCap: false };
  }
  if (p.unitPack) {
    const u = p.unitPack;
    if (u.freeUnits && tasks <= u.freeUnits) {
      return { monthlyUsd: 0, annualUsd: 0, consumedLabel: `${tasks.toLocaleString("en-US")} units`, tierLabel: "Free tier", overCap: false };
    }
    const extraPacks = Math.max(0, Math.ceil((tasks - u.includedUnits) / u.packSize));
    const monthly = Math.round((u.baseMonthly + extraPacks * u.packCost) * 100) / 100;
    return { monthlyUsd: monthly, annualUsd: Math.round(monthly * 12 * 100) / 100, consumedLabel: `${tasks.toLocaleString("en-US")} units`, tierLabel: extraPacks > 0 ? `Base + ${extraPacks} packs` : `≤${u.includedUnits.toLocaleString("en-US")} units`, overCap: false };
  }
  if (p.executionTiers) {
    const hit = p.executionTiers.find((t) => runs <= t.maxRuns);
    if (!hit) {
      const cap = p.executionTiers[p.executionTiers.length - 1].maxRuns;
      return { monthlyUsd: null, annualUsd: null, consumedLabel: `${runs.toLocaleString("en-US")} runs`, tierLabel: `>${cap.toLocaleString("en-US")} runs (custom)`, overCap: true };
    }
    const monthly = hit.monthly === 0 ? 0 : applyCycle(hit.monthly, hit.monthlyList, p.annualDiscountPct, cycle);
    return { monthlyUsd: monthly, annualUsd: Math.round(monthly * 12 * 100) / 100, consumedLabel: `${runs.toLocaleString("en-US")} runs`, tierLabel: hit.monthly === 0 ? "Free tier" : `≤${hit.maxRuns.toLocaleString("en-US")} runs`, overCap: false };
  }
  if (p.basePlusRun) {
    const r = p.basePlusRun;
    if (runs <= r.freeRuns) return { monthlyUsd: 0, annualUsd: 0, consumedLabel: `${runs.toLocaleString("en-US")} msgs`, tierLabel: "Free tier", overCap: false };
    const monthly = Math.round((r.baseMonthly + runs * r.perRun) * 100) / 100;
    return { monthlyUsd: monthly, annualUsd: Math.round(monthly * 12 * 100) / 100, consumedLabel: `${runs.toLocaleString("en-US")} msgs`, tierLabel: "Base + per-msg", overCap: false };
  }
  if (p.creditRules) {
    const cr = p.creditRules;
    const credits = Math.ceil(runs * (cr.creditPerRun + steps * cr.creditPerStep));
    const base = cycle === "annual" ? cr.baseAnnual : cr.baseMonthly;
    const extra = Math.max(0, credits - cr.includedCredits);
    const monthly = Math.round((base + extra * cr.overagePerCredit) * 100) / 100;
    return { monthlyUsd: monthly, annualUsd: Math.round(monthly * 12 * 100) / 100, consumedLabel: `${credits.toLocaleString("en-US")} credits`, tierLabel: extra > 0 ? `Startup + ${extra.toLocaleString("en-US")} extra` : "Startup (incl.)", overCap: false };
  }
  if (p.cpuSecRate) {
    const cp = p.cpuSecRate;
    const cpuSec = Math.round(tasks * cp.secPerStep);
    const billable = Math.max(0, cpuSec - cp.freeSec);
    const monthly = Math.round(billable * cp.pricePerSec * 100) / 100;
    return { monthlyUsd: monthly, annualUsd: Math.round(monthly * 12 * 100) / 100, consumedLabel: `${cpuSec.toLocaleString("en-US")} CPU-s`, tierLabel: billable === 0 ? "Free CPU quota" : "Metered CPU sec", overCap: false };
  }
  if (p.runtimeHoursTiers) {
    const hours = Math.round(((tasks * 3) / 3600) * 10) / 10;
    const hit = p.runtimeHoursTiers.find((t) => hours <= t.maxHours);
    if (!hit) return { monthlyUsd: null, annualUsd: null, consumedLabel: `${hours} hrs`, tierLabel: ">250 hrs (custom)", overCap: true };
    return { monthlyUsd: hit.monthly, annualUsd: hit.monthly * 12, consumedLabel: `${hours} hrs`, tierLabel: `≤${hit.maxHours} hrs`, overCap: false };
  }
  if (p.flatMonthly !== undefined) {
    return { monthlyUsd: p.flatMonthly, annualUsd: p.flatMonthly * 12, consumedLabel: `${runs.toLocaleString("en-US")} runs`, tierLabel: "Cloud Pro flat", overCap: false };
  }
  return { monthlyUsd: null, annualUsd: null, consumedLabel: "—", tierLabel: "Check vendor", overCap: false };
}

export function getBenchmarkStats(runs: number, steps: number, cycle: BillingCycle) {
  const paid = pricedItems
    .filter((i) => i.billingModel !== "self-hosted-oss")
    .map((i) => ({ item: i, est: estimateWorkflowCost(i, runs, steps, cycle) }))
    .filter((x) => x.est.monthlyUsd !== null && x.est.monthlyUsd > 0)
    .sort((a, b) => (a.est.monthlyUsd ?? 0) - (b.est.monthlyUsd ?? 0));
  const lowest = paid[0] ?? null;
  const median = paid.length > 0 ? paid[Math.floor(paid.length / 2)].est.monthlyUsd : null;
  return { lowestTool: lowest?.item ?? null, lowestCost: lowest?.est.monthlyUsd ?? null, medianCost: median };
}
