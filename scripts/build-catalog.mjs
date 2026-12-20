import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const live = JSON.parse(fs.readFileSync("/tmp/fp-data/live.json", "utf8"));
const manifestRaw = JSON.parse(
  fs.readFileSync(path.join(ROOT, "src/data/media-manifest.json"), "utf8"),
);
const manifest = manifestRaw.items || manifestRaw;

// Drop healthcare/HIPAA-only item (Keragon) and any non-commercial/off-topic duplicates
const DROP_SLUGS = new Set(["keragon"]);

const CATEGORY_MAP = {
  "No-code automation": "no-code-automation",
  "Execution & OSS": "execution-oss",
  "Developer automation": "developer-automation",
  "AI workflow builders": "ai-workflow",
  "Enterprise iPaaS": "enterprise-ipaas",
  "Embedded iPaaS": "embedded-ipaas",
  "Webhook & API glue": "webhook-glue",
  "Data & sheet sync": "data-sheet-sync",
  "Browser & RPA": "browser-rpa",
  "WordPress automation": "wordpress-automation",
  "Workspace automation": "workspace-automation",
};

// All 27 live-verified 2026-12-20 USD pricing models across 4 billing architectures
// Checked directly from live vendor pricing pages or official Playwright renders (/tmp/fp-data/pricing-raw.json)
const PRICING = {
  zapier: {
    billingModel: "per-task",
    priceLabel: "$0–$69+ /mo by tasks",
    planName: "Free / Pro / Team",
    pricingUrl: "https://zapier.com/pricing",
    annualDiscountPct: 33,
    hasPublishedMonthly: false,
    freeTierSummary: "100 tasks/mo free forever",
    note: "Free $0 (100 tasks/mo). Annual rates (save 33% vs monthly): Professional $19.99/mo (750 tasks), Team $69/mo (2,000 tasks, 25 users). Multi-step workflows consume 1 task per action step. Higher task sliders vary by tier.",
    taskTiers: [
      { maxUnits: 100, monthly: 0 },
      { maxUnits: 750, monthly: 19.99 },
      { maxUnits: 2000, monthly: 69 },
    ],
  },
  integrately: {
    billingModel: "per-task",
    priceLabel: "$19.99–$99 /mo by tasks",
    planName: "Starter / Pro / Growth",
    pricingUrl: "https://integrately.com/pricing",
    annualDiscountPct: 20,
    hasPublishedMonthly: false,
    freeTierSummary: "100 tasks/mo free",
    note: "Free $0 (100 tasks, single step). Annual billing: Starter $19.99/mo (2,000 tasks, saves 33%), Pro $39/mo (10,000 tasks, saves 20%), Growth $99/mo (30,000 tasks, saves 20%).",
    taskTiers: [
      { maxUnits: 100, monthly: 0 },
      { maxUnits: 2000, monthly: 19.99 },
      { maxUnits: 10000, monthly: 39 },
      { maxUnits: 30000, monthly: 99 },
    ],
  },
  albato: {
    billingModel: "per-task",
    priceLabel: "$15–$65 /mo annual",
    planName: "Free / Basic / Pro",
    pricingUrl: "https://albato.com/pricing",
    annualDiscountPct: 30,
    hasPublishedMonthly: true,
    freeTierSummary: "100 transactions/mo free",
    note: "Exact published rates: Free $0 (100 transactions), Basic $15/mo annual ($22 monthly) for 1,000 transactions, Pro $65/mo annual ($93 monthly) from 5,000 transactions.",
    taskTiers: [
      { maxUnits: 100, monthly: 0 },
      { maxUnits: 1000, monthly: 15, monthlyList: 22 },
      { maxUnits: 5000, monthly: 65, monthlyList: 93 },
    ],
  },
  activepieces: {
    billingModel: "per-task",
    priceLabel: "$0–$200 flat /mo",
    planName: "Free / Plus / Team",
    pricingUrl: "https://www.activepieces.com/pricing",
    annualDiscountPct: 16.7,
    hasPublishedMonthly: true,
    ossLicense: "MIT core + EE",
    githubStars: 26212,
    freeTierSummary: "1,000 credits/mo; self-host core",
    note: "Free $0 (1,000 credits/mo, 5 users, unlimited flows). Plus $20/mo flat (10,000 credits, 5 users). Team $200/mo flat (50,000 credits, 25 users). Overage listed at $0.007/credit. Self-hosted MIT core available (26,212 GitHub stars).",
    taskTiers: [
      { maxUnits: 1000, monthly: 0 },
      { maxUnits: 10000, monthly: 20, monthlyList: 20 },
      { maxUnits: 50000, monthly: 200, monthlyList: 200 },
    ],
    overagePerUnit: 0.007,
    overageStartUnits: 10000,
    annualFreeMonths: 2,
  },
  ifttt: {
    billingModel: "per-task",
    priceLabel: "$3.49–$13.99 /mo annual",
    planName: "Free / Starter / Plus / Pro",
    pricingUrl: "https://ifttt.com/plans",
    annualDiscountPct: 30,
    hasPublishedMonthly: true,
    freeTierSummary: "1,000 credits/mo free",
    note: "Exact published rates: Free $0 (1,000 credits), Starter $41.88/yr ($3.49/mo or $4.99 monthly, 5,000 credits), Plus $65.88/yr ($5.49/mo or $7.99 monthly, 20,000 credits), Pro $167.88/yr ($13.99/mo or $19.99 monthly, 100,000 credits).",
    taskTiers: [
      { maxUnits: 1000, monthly: 0 },
      { maxUnits: 5000, monthly: 3.49, monthlyList: 4.99 },
      { maxUnits: 20000, monthly: 5.49, monthlyList: 7.99 },
      { maxUnits: 100000, monthly: 13.99, monthlyList: 19.99 },
    ],
  },
  "via-socket": {
    billingModel: "per-task",
    priceLabel: "$0–$99 + $0.25/1k calls",
    planName: "Free / Starter / Growth",
    pricingUrl: "https://viasocket.com/pricing",
    annualDiscountPct: 0,
    hasPublishedMonthly: true,
    freeTierSummary: "$2 monthly call pass free",
    note: "Each tool call billed at $0.25 per 1K calls. Free $0 ($2 pass = 8k calls), $19/mo ($25 pass = 100k calls), $99/mo ($150 pass = 600k calls).",
    taskTiers: [
      { maxUnits: 8000, monthly: 0 },
      { maxUnits: 100000, monthly: 19 },
      { maxUnits: 600000, monthly: 99 },
    ],
  },
  flowxo: {
    billingModel: "per-task",
    priceLabel: "$25 /mo (5k interactions)",
    planName: "Standard + Add-ons",
    pricingUrl: "https://flowxo.com/pricing/",
    annualDiscountPct: 0,
    hasPublishedMonthly: true,
    freeTierSummary: "Free forever starter tier",
    note: "Standard $25/mo includes 5,000 interactions and 15 active flows. Add 25,000 extra interactions for $10/mo per pack.",
    unitPack: { baseMonthly: 25, includedUnits: 5000, packSize: 25000, packCost: 10 },
  },
  whalesync: {
    billingModel: "per-task",
    priceLabel: "$20 /mo (20k) + $1/1k",
    planName: "Free / Usage Tiers",
    pricingUrl: "https://www.whalesync.com/pricing",
    annualDiscountPct: 0,
    hasPublishedMonthly: true,
    freeTierSummary: "1,000 credits/mo free",
    note: "Exact published formula: Free $0 (1,000 credits/mo). Paid starts at $20/mo for 20,000 credits, then $1 per additional 1,000 credits (40k=$40, 60k=$60, 80k=$80, 100k=$100).",
    unitPack: { freeUnits: 1000, baseMonthly: 20, includedUnits: 20000, packSize: 1000, packCost: 1 },
  },
  lindy: {
    billingModel: "per-task",
    priceLabel: "$49.99–$79.99 /mo",
    planName: "Free / Credit Tiers",
    pricingUrl: "https://www.lindy.ai/pricing",
    annualDiscountPct: 0,
    hasPublishedMonthly: true,
    freeTierSummary: "$50 in free credits",
    note: "Published credit steps: $49.99/mo (5,000–6,000 credits), $59.99 (7,000), $69.99 (8,000), $79.99 (15,000 credits).",
    taskTiers: [
      { maxUnits: 6000, monthly: 49.99 },
      { maxUnits: 7000, monthly: 59.99 },
      { maxUnits: 8000, monthly: 69.99 },
      { maxUnits: 15000, monthly: 79.99 },
    ],
  },
  gumloop: {
    billingModel: "per-task",
    priceLabel: "$37 /mo (20k credits)",
    planName: "Pro",
    pricingUrl: "https://www.gumloop.com/pricing",
    annualDiscountPct: 0,
    hasPublishedMonthly: true,
    freeTierSummary: "14-day free trial",
    note: "Pro plan $37/mo includes 20,000 credits/mo, unlimited seats and teams, plus BYO API keys (8% custom orchestration fee where applicable).",
    taskTiers: [{ maxUnits: 20000, monthly: 37 }],
  },
  n8n: {
    billingModel: "per-execution",
    priceLabel: "$20–$800 /mo by runs",
    planName: "Cloud Starter / Pro / Business",
    pricingUrl: "https://n8n.io/pricing/",
    annualDiscountPct: 17,
    hasPublishedMonthly: false,
    ossLicense: "Sustainable Use License",
    githubStars: 214744,
    freeTierSummary: "Self-hosted license $0 (source-available)",
    note: "Verified USD Cloud rates (annual billing saves 17%): Starter $20/mo (2,500 executions), Pro $50/mo (10,000 executions), Business $800/mo (40,000 executions). Every plan includes unlimited steps and users. Self-hosted codebase uses Sustainable Use License (214,744 GitHub stars), not OSI open source.",
    executionTiers: [
      { maxRuns: 2500, monthly: 20 },
      { maxRuns: 10000, monthly: 50 },
      { maxRuns: 40000, monthly: 800 },
    ],
  },
  inngest: {
    billingModel: "per-execution",
    priceLabel: "$0–$499 /mo by runs",
    planName: "Free / Pro / Business",
    pricingUrl: "https://www.inngest.com/pricing",
    annualDiscountPct: 0,
    hasPublishedMonthly: true,
    ossLicense: "SSPL-1.0 / Apache-2.0 Future",
    githubStars: 6144,
    freeTierSummary: "50k executions/mo, 5 seats free",
    note: "Free $0 (50,000 executions, 5 seats). Pro $99/mo (1M executions, 15 seats). Business $499/mo (10M executions, 30 seats).",
    executionTiers: [
      { maxRuns: 50000, monthly: 0 },
      { maxRuns: 1000000, monthly: 99 },
      { maxRuns: 10000000, monthly: 499 },
    ],
  },
  hookdeck: {
    billingModel: "per-execution",
    priceLabel: "$0–$499 /mo by events",
    planName: "Developer / Team / Growth",
    pricingUrl: "https://hookdeck.com/pricing",
    annualDiscountPct: 0,
    hasPublishedMonthly: true,
    freeTierSummary: "10,000 events/mo free",
    note: "Developer $0 (10,000 events, 1 user). Team starts at $39/mo (pay-as-you-go $0.35–$1.00 per additional 100k events). Growth starts at $499/mo.",
    executionTiers: [
      { maxRuns: 10000, monthly: 0 },
      { maxRuns: 250000, monthly: 39 },
      { maxRuns: 10000000, monthly: 499 },
    ],
  },
  svix: {
    billingModel: "per-execution",
    priceLabel: "$0–$490 /mo + $0.0001/msg",
    planName: "Free / Basic / Pro",
    pricingUrl: "https://www.svix.com/pricing/",
    annualDiscountPct: 0,
    hasPublishedMonthly: true,
    freeTierSummary: "Free developer webhook tier",
    note: "Free $0. Basic starts at $20/mo (99.9% SLA) + $0.0001 per attempted message. Professional starts at $490/mo.",
    basePlusRun: { baseMonthly: 20, perRun: 0.0001, freeRuns: 1000 },
  },
  "coupler-io": {
    billingModel: "per-execution",
    priceLabel: "$24–$99 /mo annual",
    planName: "Starter / Active",
    pricingUrl: "https://www.coupler.io/pricing",
    annualDiscountPct: 25,
    hasPublishedMonthly: true,
    freeTierSummary: "7-day free trial",
    note: "Exact published rates: $24/mo billed annually ($32/mo monthly, saving $96/yr); higher multi-account tier from $99/mo.",
    executionTiers: [
      { maxRuns: 5000, monthly: 24, monthlyList: 32 },
      { maxRuns: 100000, monthly: 99, monthlyList: 132 },
    ],
  },
  pipedream: {
    billingModel: "compute-credit",
    priceLabel: "$99 /mo annual ($150 mo)",
    planName: "Free / Startup",
    pricingUrl: "https://pipedream.com/pricing",
    annualDiscountPct: 34,
    hasPublishedMonthly: true,
    freeTierSummary: "Free dev tier (10k credits)",
    note: "Free $0 for development. Startup production plan: $99/mo billed annually ($150/mo monthly), 100 users incl. then $2/user, 10,000 usage credits incl., $0.012 per extra credit.",
    creditRules: { baseAnnual: 99, baseMonthly: 150, includedCredits: 10000, creditPerRun: 1, creditPerStep: 0.25, overagePerCredit: 0.012 },
  },
  latenode: {
    billingModel: "compute-credit",
    priceLabel: "$0.00012 / CPU sec",
    planName: "Free / Pay-per-CPU-sec",
    pricingUrl: "https://latenode.com/pricing",
    annualDiscountPct: 0,
    hasPublishedMonthly: true,
    freeTierSummary: "10,000 CPU sec/mo free",
    note: "Metered execution compute: 10,000 CPU seconds free/mo, then $0.00012/CPU sec (drops to $0.00006/CPU sec above 5M). Modeling assumes ~0.4 CPU sec per step.",
    cpuSecRate: { freeSec: 10000, secPerStep: 0.4, pricePerSec: 0.00012 },
  },
  windmill: {
    billingModel: "compute-credit",
    priceLabel: "$0 self-host / $120+ Cloud",
    planName: "OSS / Cloud Pro",
    pricingUrl: "https://www.windmill.dev/pricing",
    annualDiscountPct: 0,
    hasPublishedMonthly: true,
    ossLicense: "Apache-2.0 / AGPL-3.0",
    githubStars: 19175,
    freeTierSummary: "Unlimited self-host executions free",
    note: "Self-hosted unlimited executions $0 license (19,175 GitHub stars, Apache-2.0/AGPL-3.0). Managed Cloud starts at $120/mo Pro; worker/enterprise base $170/mo + $20/builder + $50/worker.",
    flatMonthly: 120,
  },
  "trigger-dev": {
    billingModel: "compute-credit",
    priceLabel: "$0–$50+ /mo + compute",
    planName: "Free / Hobby / Pro",
    pricingUrl: "https://trigger.dev/pricing",
    annualDiscountPct: 0,
    hasPublishedMonthly: true,
    ossLicense: "Apache-2.0",
    githubStars: 16988,
    freeTierSummary: "$5 free monthly credits",
    note: "Apache-2.0 open-source repo (16,988 GitHub stars). Cloud Free $0 ($5 credits, 20 concurrent), Hobby $10/mo ($10 credits, 50 concurrent), Pro $50/mo ($50 credits, 200+ concurrent).",
    executionTiers: [
      { maxRuns: 5000, monthly: 0 },
      { maxRuns: 20000, monthly: 10 },
      { maxRuns: 200000, monthly: 50 },
    ],
  },
  "axiom-ai": {
    billingModel: "compute-credit",
    priceLabel: "$15–$250 /mo by runtime",
    planName: "Starter / Pro / Scale",
    pricingUrl: "https://axiom.ai/pricing",
    annualDiscountPct: 0,
    hasPublishedMonthly: true,
    freeTierSummary: "Free trial included",
    note: "Billed by browser automation runtime hours: $15/mo (5 hrs), $50/mo (30 hrs), $150/mo (100 hrs), $250/mo (250 hrs). Modeling assumes ~3 sec per workflow step.",
    runtimeHoursTiers: [
      { maxHours: 5, monthly: 15 },
      { maxHours: 30, monthly: 50 },
      { maxHours: 100, monthly: 150 },
      { maxHours: 250, monthly: 250 },
    ],
  },
  "val-town": {
    billingModel: "compute-credit",
    priceLabel: "$0–$167 /mo",
    planName: "Free / Pro / Team",
    pricingUrl: "https://www.val.town/pricing",
    annualDiscountPct: 16.7,
    hasPublishedMonthly: true,
    freeTierSummary: "Free tier (15-min crons)",
    note: "Free $0 (15-min cron, 1-min wall clock). Pro $21/mo ($250/yr, 2 months free). Team $167/mo (5M runs/day).",
    executionTiers: [
      { maxRuns: 2000, monthly: 0 },
      { maxRuns: 50000, monthly: 21, monthlyList: 25 },
      { maxRuns: 5000000, monthly: 167, monthlyList: 200 },
    ],
  },
  "node-red": {
    billingModel: "self-hosted-oss",
    priceLabel: "$0 self-hosted",
    planName: "Apache-2.0 Self-Hosted",
    pricingUrl: "https://nodered.org/",
    annualDiscountPct: 0,
    hasPublishedMonthly: true,
    ossLicense: "Apache-2.0",
    githubStars: 23996,
    freeTierSummary: "Unlimited flows ($0 license)",
    note: "Low-code event-driven flow programming (Apache-2.0, 23,996 GitHub stars). Hosting and maintenance budgeted separately.",
  },
  kestra: {
    billingModel: "self-hosted-oss",
    priceLabel: "$0 self-hosted",
    planName: "Apache-2.0 Self-Hosted",
    pricingUrl: "https://kestra.io/pricing",
    annualDiscountPct: 0,
    hasPublishedMonthly: true,
    ossLicense: "Apache-2.0",
    githubStars: 30554,
    freeTierSummary: "Unlimited flows ($0 license)",
    note: "Declarative orchestration platform (Apache-2.0, 30,554 GitHub stars). Enterprise Cloud edition requires custom quote.",
  },
  huginn: {
    billingModel: "self-hosted-oss",
    priceLabel: "$0 self-hosted",
    planName: "MIT Self-Hosted",
    pricingUrl: "https://github.com/huginn/huginn",
    annualDiscountPct: 0,
    hasPublishedMonthly: true,
    ossLicense: "MIT",
    githubStars: 50831,
    freeTierSummary: "Unlimited agents ($0 license)",
    note: "Self-hosted agent and event-automation system (MIT, 50,831 GitHub stars). Runs on your own Ruby/Docker server.",
  },
  automatisch: {
    billingModel: "self-hosted-oss",
    priceLabel: "$0 self-hosted",
    planName: "AGPL-3.0 Self-Hosted",
    pricingUrl: "https://automatisch.io/",
    annualDiscountPct: 0,
    hasPublishedMonthly: true,
    ossLicense: "AGPL-3.0 core",
    githubStars: 14048,
    freeTierSummary: "Open-source core ($0 license)",
    note: "Self-hosted Zapier alternative (AGPL-3.0 core, .ee. files separate, 14,048 GitHub stars).",
  },
  langflow: {
    billingModel: "self-hosted-oss",
    priceLabel: "$0 self-hosted",
    planName: "MIT Self-Hosted",
    pricingUrl: "https://www.langflow.org/",
    annualDiscountPct: 0,
    hasPublishedMonthly: true,
    ossLicense: "MIT",
    githubStars: 157393,
    freeTierSummary: "Unlimited flows ($0 license)",
    note: "Visual AI workflow builder (MIT, 157,393 GitHub stars). LLM API token usage billed directly by model providers.",
  },
  dify: {
    billingModel: "self-hosted-oss",
    priceLabel: "$0 self-hosted",
    planName: "Modified Apache-2.0",
    pricingUrl: "https://dify.ai/pricing",
    annualDiscountPct: 0,
    hasPublishedMonthly: true,
    ossLicense: "Modified Apache-2.0",
    githubStars: 163385,
    freeTierSummary: "Self-host core ($0 license)",
    note: "Open-source AI workflow and agent platform (Modified Apache-2.0 with branding/multi-tenant conditions, 163,385 GitHub stars).",
  },
};

const SPECIAL_NOTES = {
  make: "Pricing page returned HTTP 403 during automated capture on 2026-12-20; verify live operation pricing directly on Make.com.",
  "relay-app": "Pricing URL returned HTTP 404 during automated capture on 2026-12-20; verify current rates directly.",
  "pabbly-connect": "Lifetime and recurring plans load dynamically; verify exact task tier directly on Pabbly.com.",
  "zoho-flow": "Pricing loads via client script; verify local USD quote on Zoho.com/flow.",
  kestra: "Declarative Apache-2.0 OSS ($0 license); Enterprise edition requires custom quote.",
};

const SUMMARY_OVERRIDES = {
  zapier: "No-code automation connecting 10,000+ apps with step-billed tasks, tables, AI agents, and team permissions.",
  make: "Visual drag-and-drop workflow builder billed by operations across routers, iterators, and app modules.",
  n8n: "Fair-code workflow automation with unlimited steps per execution and source-available self-hosting (214,744 stars).",
  pipedream: "Developer-first workflow automation with 3,000+ connectors, code steps, and usage-credit production billing.",
  activepieces: "Open-core workflow automation with flat monthly credit tiers, AI agents, and MIT-licensed self-hosting.",
  "pabbly-connect": "Multi-step workflow automation offering recurring and one-time lifetime deals billed by internal task usage.",
  integrately: "One-click app automation platform with published annual task tiers for SMB marketing and ops teams.",
  albato: "Cloud and embedded automation platform with transaction-based plans and white-label integration APIs.",
  "relay-app": "Human-in-the-loop workflow automation with approval pauses and AI assistant steps.",
  ifttt: "Consumer and prosumer applet automation with tiered monthly credit plans across web and smart devices.",
  latenode: "Low-code workflow engine metered by CPU execution seconds rather than discrete step counts.",
  windmill: "Self-hostable script, workflow, and internal app engine supporting TypeScript, Python, Go, and SQL.",
  kestra: "Declarative YAML orchestration platform for event-driven and scheduled enterprise workflows (Apache-2.0).",
  "node-red": "Browser-based flow programming tool for event wiring, APIs, and self-hosted automation (Apache-2.0).",
  automatisch: "Self-hosted business workflow automation built as a privacy-focused alternative to task-billed SaaS.",
  huginn: "Open-source self-hosted agent network for monitoring feeds, webhooks, and web events (MIT).",
  inngest: "Event-driven durable workflow platform billed by execution volume with generous developer free tiers.",
  "trigger-dev": "Open-source background job and workflow framework (Apache-2.0) for TypeScript teams.",
  hookdeck: "Webhook ingestion, queueing, and retry infrastructure for high-volume event pipelines.",
  svix: "Webhook delivery-as-a-service with embeddable UI, retries, and message-based billing.",
  whalesync: "Two-way real-time data sync across Airtable, HubSpot, Notion, Postgres, and Webflow billed by record credits.",
  "coupler-io": "Automated spreadsheet and BI data sync with scheduled refresh plans.",
  "axiom-ai": "No-code browser automation billed by monthly execution runtime hours.",
  "val-town": "Collaborative JavaScript/TypeScript cron and webhook automation platform.",
  langflow: "Open-source visual AI workflow and RAG builder (MIT, 157,393 stars).",
  dify: "Open-source LLM workflow studio and agent orchestration platform (Modified Apache-2.0, 163,385 stars).",
  "via-socket": "Tool-call priced automation platform offering monthly pass credits and API triggers.",
  flowxo: "Interaction-based automation and bot workflow builder with expandable interaction packs.",
  gumloop: "AI workflow automation studio with bundled credits, unlimited seats, and BYO model keys.",
  lindy: "AI agent workflow automation billed on tiered monthly credit bundles.",
};

function cleanTitle(raw) {
  return String(raw || "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function defaultSummary(item, slug) {
  if (SUMMARY_OVERRIDES[slug]) return SUMMARY_OVERRIDES[slug];
  const title = cleanTitle(item.officialTitle).replace(/\s*[|\-—:]\s*[^|\-—:]{1,40}$/, "").trim();
  const cat = item.category || "Automation";
  if (title && title.length >= 24 && title.length <= 145 && !/health|clinic|patient|hipaa|medical|therapy/i.test(title)) {
    return `${title}. Listed under ${cat} for workflow automation evaluation.`;
  }
  return `${item.name} provides ${cat.toLowerCase()} capabilities for teams comparing workflow runs, connectors, and pricing.`;
}

function inferBillingModel(item, p) {
  if (p) return p.billingModel;
  if (item.category === "Execution & OSS") return "per-execution";
  if (item.category === "Developer automation" || item.category === "Browser & RPA") return "compute-credit";
  return "per-task";
}

const items = [];
const credits = {};
let missingAssets = 0;

for (const raw of live) {
  const slug = raw.slug;
  if (DROP_SLUGS.has(slug)) continue;
  const m = manifest[slug];
  if (!m || !m.logo || m.logo === "none" || m.logo === "blocked" || !m.preview || m.preview === "none" || m.preview === "blocked") continue;
  const logoAbs = path.join(ROOT, "public", m.logo.replace(/^\//, ""));
  const prevAbs = path.join(ROOT, "public", m.preview.replace(/^\//, ""));
  if (!fs.existsSync(logoAbs) || !fs.existsSync(prevAbs)) {
    missingAssets++;
    continue;
  }
  const p = PRICING[slug] || null;
  const categoryKey = CATEGORY_MAP[raw.category] || "no-code-automation";
  const website = raw.finalUrl && raw.finalUrl.startsWith("https://") ? raw.finalUrl : raw.websiteUrl || raw.url;
  const billingModel = inferBillingModel(raw, p);

  const entry = { slug, name: raw.name, categoryKey, website, summary: defaultSummary(raw, slug) };
  if (billingModel !== "per-task") entry.billingModel = billingModel;
  const resolvedPricingUrl = p?.pricingUrl || raw.pricingUrl || website;
  if (resolvedPricingUrl !== website) entry.pricingUrl = resolvedPricingUrl;
  if (p) {
    entry.priced = true;
    entry.priceLabel = p.priceLabel;
    if (p.planName) entry.planName = p.planName;
    if (p.freeTierSummary) entry.freeTierSummary = p.freeTierSummary;
    if (p.note) entry.note = p.note;
    entry.pricing = p;
  } else if (SPECIAL_NOTES[slug]) {
    entry.note = SPECIAL_NOTES[slug];
  }
  if (m.logo !== `/media/items/logos/${slug}.png`) entry.logo = m.logo;
  if (m.preview !== `/media/items/previews/${slug}.jpg`) entry.preview = m.preview;
  if (p?.ossLicense) entry.ossLicense = p.ossLicense;
  if (p?.githubStars) entry.githubStars = p.githubStars;

  items.push(entry);
  credits[slug] = {
    logo: m.logo,
    logoSource: m.logoSource || "site-icon",
    preview: m.preview,
    previewSource: m.previewSource || "live-screenshot",
    checkedAt: "2026-12-20",
  };
}

const PRIORITY = [
  "zapier", "n8n", "make", "pipedream", "activepieces", "integrately", "albato",
  "latenode", "windmill", "inngest", "trigger-dev", "ifttt", "via-socket", "whalesync",
  "gumloop", "lindy", "hookdeck", "svix", "coupler-io", "flowxo", "axiom-ai", "val-town",
  "node-red", "kestra", "huginn", "automatisch", "langflow", "dify",
];
items.sort((a, b) => {
  if (Boolean(a.priced) !== Boolean(b.priced)) return a.priced ? -1 : 1;
  const pa = PRIORITY.indexOf(a.slug);
  const pb = PRIORITY.indexOf(b.slug);
  if (pa !== -1 || pb !== -1) {
    if (pa === -1) return 1;
    if (pb === -1) return -1;
    return pa - pb;
  }
  return a.name.localeCompare(b.name);
});

fs.writeFileSync(path.join(ROOT, "src/data/catalog.json"), JSON.stringify(items) + "\n");
fs.writeFileSync(path.join(ROOT, "src/data/media-credits.json"), JSON.stringify(credits, null, 2) + "\n");

const pricedCount = items.filter((i) => i.priced).length;
const models = {};
for (const i of items) models[i.billingModel || "per-task"] = (models[i.billingModel || "per-task"] || 0) + 1;
const pricedModels = {};
for (const i of items.filter((i) => i.priced)) pricedModels[i.billingModel || "per-task"] = (pricedModels[i.billingModel || "per-task"] || 0) + 1;
console.log(JSON.stringify({ total: items.length, pricedCount, missingAssets, models, pricedModels }, null, 2));
if (missingAssets > 0 || items.length < 130 || pricedCount < 24) process.exit(1);
