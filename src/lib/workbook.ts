import { estimateWorkflowCost, items, pricedItems, type BillingCycle } from "./catalog";
import { buildXlsxBytes, type Cell, type Sheet } from "./xlsx";

export interface WorkbookOptions {
  sampleOnly: boolean;
  runsPerMonth: number;
  stepsPerRun: number;
  billingCycle: BillingCycle;
}

const SAMPLE_SLUGS = [
  "zapier", "n8n", "pipedream", "activepieces", "integrately",
  "albato", "latenode", "inngest", "whalesync", "node-red",
];

const c = (v: string | number, s = 0): Cell => ({ v, s });
const f = (formula: string, s = 2): Cell => ({ f: formula, s });

export function buildWorkflowWorkbook(opts: WorkbookOptions): Uint8Array {
  const runs = Math.max(100, Math.min(500000, Math.round(opts.runsPerMonth || 2000)));
  const steps = Math.max(1, Math.min(100, Math.round(opts.stepsPerRun || 6)));
  const cycle: BillingCycle = opts.billingCycle === "monthly" ? "monthly" : "annual";

  const selected = opts.sampleOnly
    ? pricedItems.filter((i) => SAMPLE_SLUGS.includes(i.slug)).slice(0, 10)
    : pricedItems;

  const inputsSheet: Sheet = {
    name: "Inputs",
    widths: [34, 20, 44],
    rows: [
      [c("FlowPintail Cost Model", 1), c("Value", 1), c("Notes", 1)],
      [c("Monthly workflow runs"), c(runs), c("Adjust between 100 and 500,000")],
      [c("Average steps per workflow run"), c(steps), c("Multiplies task-billed platforms")],
      [c("Billing cycle (annual=1, monthly=0)"), c(cycle === "annual" ? 1 : 0), c("1 applies published annual rate")],
      [c("Total monthly tasks (runs × steps)"), f("B2*B3", 2), c("Consumed by task/credit platforms")],
      [c("Verified pricing checked date"), c("2026-12-20"), c("Public vendor pricing pages only")],
      [c("Included rows"), c(selected.length), c(opts.sampleOnly ? "Sample (10 tools)" : `Full workbook (${items.length} tools)`)],
      [c("Median commercial monthly (USD)"), f("MEDIAN('Rate Comparison'!E2:E" + (selected.length + 1) + ")", 3), c("Live formula over priced rows")],
      [c("Lowest annual spend (USD)"), f("MIN('Rate Comparison'!F2:F" + (selected.length + 1) + ")", 3), c("Includes $0 self-hosted licenses")],
      [c("Notice"), c("Budgeting only"), c("Not legal, tax, medical, or HIPAA compliance advice")],
    ],
  };

  const rateRows: Cell[][] = [
    [
      c("Vendor", 1),
      c("Billing Model", 1),
      c("Plan", 1),
      c("Free Tier", 1),
      c("Est. Monthly (USD)", 1),
      c("Est. Annual (USD)", 1),
      c("Cost / 1k Runs", 1),
      c("Published Rate", 1),
      c("Official Pricing URL", 1),
    ],
  ];

  selected.forEach((tool, idx) => {
    const r = idx + 2;
    const p = tool.pricing!;
    let expr = "0";
    if (p.billingModel === "self-hosted-oss") {
      expr = "0";
    } else if (p.taskTiers) {
      const cap = p.taskTiers[p.taskTiers.length - 1];
      let inner = p.overagePerUnit && p.overageStartUnits !== undefined
        ? `${p.taskTiers[1]?.monthly ?? cap.monthly}+MAX(0,Inputs!$B$5-${p.overageStartUnits})*${p.overagePerUnit}`
        : String(cap.monthly);
      for (let i = p.taskTiers.length - 1; i >= 0; i--) {
        const t = p.taskTiers[i];
        const mo = t.monthlyList ?? (p.annualDiscountPct > 0 ? Math.round((t.monthly / (1 - p.annualDiscountPct / 100)) * 100) / 100 : t.monthly);
        inner = `IF(Inputs!$B$5<=${t.maxUnits},IF(Inputs!$B$4=1,${t.monthly},${mo}),${inner})`;
      }
      expr = inner;
    } else if (p.unitPack) {
      const u = p.unitPack;
      const paid = `${u.baseMonthly}+MAX(0,ROUNDUP((Inputs!$B$5-${u.includedUnits})/${u.packSize},0))*${u.packCost}`;
      expr = u.freeUnits ? `IF(Inputs!$B$5<=${u.freeUnits},0,${paid})` : paid;
    } else if (p.executionTiers) {
      const cap = p.executionTiers[p.executionTiers.length - 1];
      let inner = String(cap.monthly);
      for (let i = p.executionTiers.length - 1; i >= 0; i--) {
        const t = p.executionTiers[i];
        const mo = t.monthlyList ?? (p.annualDiscountPct > 0 ? Math.round((t.monthly / (1 - p.annualDiscountPct / 100)) * 100) / 100 : t.monthly);
        inner = `IF(Inputs!$B$2<=${t.maxRuns},IF(Inputs!$B$4=1,${t.monthly},${mo}),${inner})`;
      }
      expr = inner;
    } else if (p.basePlusRun) {
      expr = `IF(Inputs!$B$2<=${p.basePlusRun.freeRuns},0,ROUND(${p.basePlusRun.baseMonthly}+Inputs!$B$2*${p.basePlusRun.perRun},2))`;
    } else if (p.creditRules) {
      const cr = p.creditRules;
      const creds = `ROUNDUP(Inputs!$B$2*(${cr.creditPerRun}+Inputs!$B$3*${cr.creditPerStep}),0)`;
      expr = `ROUND(IF(Inputs!$B$4=1,${cr.baseAnnual},${cr.baseMonthly})+MAX(0,${creds}-${cr.includedCredits})*${cr.overagePerCredit},2)`;
    } else if (p.cpuSecRate) {
      const cp = p.cpuSecRate;
      expr = `ROUND(MAX(0,Inputs!$B$5*${cp.secPerStep}-${cp.freeSec})*${cp.pricePerSec},2)`;
    } else if (p.runtimeHoursTiers) {
      const hrs = `(Inputs!$B$5*3/3600)`;
      let inner = String(p.runtimeHoursTiers[p.runtimeHoursTiers.length - 1].monthly);
      for (let i = p.runtimeHoursTiers.length - 1; i >= 0; i--) {
        inner = `IF(${hrs}<=${p.runtimeHoursTiers[i].maxHours},${p.runtimeHoursTiers[i].monthly},${inner})`;
      }
      expr = inner;
    } else if (p.flatMonthly !== undefined) {
      expr = String(p.flatMonthly);
    }
    rateRows.push([
      c(tool.name), c(tool.billingModel), c(tool.planName), c(tool.freeTierSummary),
      f(expr, 2), f(`ROUND(E${r}*12,2)`, 2), f(`IF(Inputs!$B$2>0,ROUND(E${r}/(Inputs!$B$2/1000),2),0)`, 2),
      c(tool.priceLabel), c(tool.pricingUrl),
    ]);
  });

  const rateSheet: Sheet = { name: "Rate Comparison", widths: [18, 16, 22, 24, 18, 18, 16, 26, 36], rows: rateRows };

  const matrixScenarios = [
    [500, 3], [2000, 6], [10000, 10], [40000, 10],
  ];
  const matrixRows: Cell[][] = [
    [c("Vendor", 1), c("Model", 1), ...matrixScenarios.map(([r, s]) => c(`${r.toLocaleString("en-US")}×${s}`, 1)), c("10k×10 / 2k×6", 1)],
  ];
  selected.forEach((tool, idx) => {
    const r = idx + 2;
    const vals = matrixScenarios.map(([rn, st]) => {
      const est = estimateWorkflowCost(tool, rn, st, cycle);
      return est.monthlyUsd !== null ? c(est.monthlyUsd, 2) : c("Custom");
    });
    matrixRows.push([c(tool.name), c(tool.billingModel), ...vals, f(`IF(AND(ISNUMBER(D${r}),D${r}>0,ISNUMBER(E${r})),ROUND(E${r}/D${r},1),0)`, 2)]);
  });
  const matrixSheet: Sheet = { name: "Runs x Steps Matrix", widths: [18, 16, 14, 14, 14, 14, 16], rows: matrixRows };

  const dirItems = opts.sampleOnly ? selected : items;
  const dirRows: Cell[][] = [
    [c("Name", 1), c("Category", 1), c("Billing Model", 1), c("Price Summary", 1), c("Checked", 1), c("Website", 1)],
    ...dirItems.map((it) => [c(it.name), c(it.category), c(it.billingModel), c(it.priceLabel), c(it.sourceChecked), c(it.website)]),
  ];
  const dirSheet: Sheet = { name: "Full Directory", widths: [22, 22, 16, 24, 14, 38], rows: dirRows };

  const scoreRows: Cell[][] = [
    [c("Evaluation Criterion", 1), c("Weight", 1), c("Candidate A (0-5)", 1), c("Candidate B (0-5)", 1), c("Weighted A", 1), c("Weighted B", 1)],
    [c("Annualized cost at peak step depth"), c(0.25), c(0), c(0), f("B2*C2", 2), f("B2*D2", 2)],
    [c("Pre-built connector coverage"), c(0.20), c(0), c(0), f("B3*C3", 2), f("B3*D3", 2)],
    [c("Retry, dead-letter & observability"), c(0.15), c(0), c(0), f("B4*C4", 2), f("B4*D4", 2)],
    [c("Self-hosting & data residency control"), c(0.15), c(0), c(0), f("B5*C5", 2), f("B5*D5", 2)],
    [c("Code steps & version control (Git)"), c(0.10), c(0), c(0), f("B6*C6", 2), f("B6*D6", 2)],
    [c("SSO, RBAC & audit logging"), c(0.10), c(0), c(0), f("B7*C7", 2), f("B7*D7", 2)],
    [c("Vendor lock-in & export portability"), c(0.05), c(0), c(0), f("B8*C8", 2), f("B8*D8", 2)],
    [c("Total weighted score", 4), f("SUM(B2:B8)", 4), c(""), c(""), f("SUM(E2:E8)", 3), f("SUM(F2:F8)", 3)],
  ];
  const scoreSheet: Sheet = { name: "iPaaS & Security Scorecard", widths: [36, 12, 18, 18, 14, 14], rows: scoreRows };

  return buildXlsxBytes([inputsSheet, rateSheet, matrixSheet, dirSheet, scoreSheet]);
}
