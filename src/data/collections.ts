import catalogRaw from "./catalog.json";

export interface ComparePair {
  slug: string; a: string; b: string; titleEn: string; titleZh: string; angleEn: string; angleZh: string;
}
export interface BudgetScenario {
  slug: string; titleEn: string; titleZh: string; runsPerMonth: number; stepsPerRun: number; cycle: "annual" | "monthly"; focusSlugs: string[]; summaryEn: string; summaryZh: string;
}
export interface GuideMeta {
  slug: string; titleEn: string; titleZh: string; summaryEn: string; summaryZh: string; published: string; readMinutes: number;
}

export const comparePairs: ComparePair[] = [
  { slug: "zapier-vs-n8n", a: "zapier", b: "n8n", titleEn: "Zapier vs n8n", titleZh: "Zapier 对比 n8n", angleEn: "Task-billed steps vs unlimited-step executions and self-hosting", angleZh: "按步骤扣任务与不限步骤按执行计费对比" },
  { slug: "zapier-vs-make", a: "zapier", b: "make", titleEn: "Zapier vs Make", titleZh: "Zapier 对比 Make", angleEn: "Linear task billing vs visual scenario operations", angleZh: "线性任务计费与可视化流程对比" },
  { slug: "make-vs-n8n", a: "make", b: "n8n", titleEn: "Make vs n8n", titleZh: "Make 对比 n8n", angleEn: "Hosted visual scenarios vs fair-code execution pricing", angleZh: "云端可视化方案与源码可用执行计费对比" },
  { slug: "activepieces-vs-zapier", a: "activepieces", b: "zapier", titleEn: "Activepieces vs Zapier", titleZh: "Activepieces 对比 Zapier", angleEn: "Flat monthly credit plans & MIT core vs step-billed tasks", angleZh: "固定月度积分与开源核心对比按任务计费" },
  { slug: "pipedream-vs-n8n", a: "pipedream", b: "n8n", titleEn: "Pipedream vs n8n", titleZh: "Pipedream 对比 n8n", angleEn: "Managed code credits vs execution-tier cloud & self-host", angleZh: "代码算力积分与执行次数档位对比" },
  { slug: "integrately-vs-zapier", a: "integrately", b: "zapier", titleEn: "Integrately vs Zapier", titleZh: "Integrately 对比 Zapier", angleEn: "Lower per-task annual tiers vs 10,000-app catalog", angleZh: "低价年付任务档与万级应用生态对比" },
  { slug: "albato-vs-zapier", a: "albato", b: "zapier", titleEn: "Albato vs Zapier", titleZh: "Albato 对比 Zapier", angleEn: "Transaction bundles & embedded iPaaS vs Zapier Teams", angleZh: "交易包与嵌入式集成对比 Zapier 团队版" },
  { slug: "latenode-vs-n8n", a: "latenode", b: "n8n", titleEn: "Latenode vs n8n", titleZh: "Latenode 对比 n8n", angleEn: "Per-CPU-second metering vs flat execution packs", angleZh: "按算力秒数计费与固定执行包对比" },
  { slug: "windmill-vs-n8n", a: "windmill", b: "n8n", titleEn: "Windmill vs n8n", titleZh: "Windmill 对比 n8n", angleEn: "Script-first worker engine vs node-based visual automation", angleZh: "脚本优先引擎与节点可视化流程对比" },
  { slug: "inngest-vs-trigger-dev", a: "inngest", b: "trigger-dev", titleEn: "Inngest vs Trigger.dev", titleZh: "Inngest 对比 Trigger.dev", angleEn: "Durable event executions vs Apache-2.0 TypeScript jobs", angleZh: "持久化事件执行与开源 TypeScript 任务对比" },
  { slug: "hookdeck-vs-svix", a: "hookdeck", b: "svix", titleEn: "Hookdeck vs Svix", titleZh: "Hookdeck 对比 Svix", angleEn: "Inbound webhook queueing vs outbound delivery SaaS", angleZh: "入站事件队列与出站推送服务对比" },
  { slug: "n8n-vs-node-red", a: "n8n", b: "node-red", titleEn: "n8n vs Node-RED", titleZh: "n8n 对比 Node-RED", angleEn: "Business connectors & Sustainable Use vs Apache-2.0 flows", angleZh: "商业连接器与 Apache-2.0 自由流编排对比" },
  { slug: "n8n-vs-automatisch", a: "n8n", b: "automatisch", titleEn: "n8n vs Automatisch", titleZh: "n8n 对比 Automatisch", angleEn: "Sustainable Use License vs AGPL-3.0 self-hosted core", angleZh: "源码可用许可与 AGPL-3.0 自建核心对比" },
  { slug: "activepieces-vs-n8n", a: "activepieces", b: "n8n", titleEn: "Activepieces vs n8n", titleZh: "Activepieces 对比 n8n", angleEn: "Flat credit bundles vs unlimited-step execution caps", angleZh: "固定积分包与不限步骤执行上限对比" },
  { slug: "kestra-vs-windmill", a: "kestra", b: "windmill", titleEn: "Kestra vs Windmill", titleZh: "Kestra 对比 Windmill", angleEn: "Declarative YAML orchestration vs code-driven internal tools", angleZh: "声明式配置与代码驱动内部工具对比" },
  { slug: "dify-vs-langflow", a: "dify", b: "langflow", titleEn: "Dify vs Langflow", titleZh: "Dify 对比 Langflow", angleEn: "Modified Apache-2.0 studio vs MIT visual RAG builder", angleZh: "限制性 Apache-2.0 工作室与 MIT 可视化工具对比" },
  { slug: "gumloop-vs-lindy", a: "gumloop", b: "lindy", titleEn: "Gumloop vs Lindy", titleZh: "Gumloop 对比 Lindy", angleEn: "Unlimited-seat credit studio vs tiered agent credits", angleZh: "不限席位积分工作室与分级代理积分对比" },
  { slug: "whalesync-vs-coupler-io", a: "whalesync", b: "coupler-io", titleEn: "Whalesync vs Coupler.io", titleZh: "Whalesync 对比 Coupler.io", angleEn: "Two-way record sync credits vs scheduled report refreshes", angleZh: "双向记录同步与定时报表刷新对比" },
  { slug: "ifttt-vs-zapier", a: "ifttt", b: "zapier", titleEn: "IFTTT vs Zapier", titleZh: "IFTTT 对比 Zapier", angleEn: "Low-cost credit applets vs B2B team workflows", angleZh: "低价轻量化脚本与企业团队流程对比" },
  { slug: "via-socket-vs-zapier", a: "via-socket", b: "zapier", titleEn: "viaSocket vs Zapier", titleZh: "viaSocket 对比 Zapier", angleEn: "$0.25 per 1K tool calls vs bundled task steps", angleZh: "每千次调用 0.25 美元与阶梯任务包对比" },
  { slug: "flowxo-vs-integrately", a: "flowxo", b: "integrately", titleEn: "Flow XO vs Integrately", titleZh: "Flow XO 对比 Integrately", angleEn: "Interaction add-on packs vs annual task tiers", angleZh: "互动叠加包与年付任务档位对比" },
  { slug: "axiom-ai-vs-latenode", a: "axiom-ai", b: "latenode", titleEn: "Axiom.ai vs Latenode", titleZh: "Axiom.ai 对比 Latenode", angleEn: "Browser runtime hours vs metered CPU seconds", angleZh: "浏览器运行小时与算力秒数计费对比" },
  { slug: "val-town-vs-pipedream", a: "val-town", b: "pipedream", titleEn: "Val Town vs Pipedream", titleZh: "Val Town 对比 Pipedream", angleEn: "Serverless JS crons vs connector-heavy credits", angleZh: "云端脚本定时与集成连接器积分对比" },
  { slug: "huginn-vs-node-red", a: "huginn", b: "node-red", titleEn: "Huginn vs Node-RED", titleZh: "Huginn 对比 Node-RED", angleEn: "MIT Ruby agent network vs Apache-2.0 flow canvas", angleZh: "MIT 代理网络与 Apache-2.0 节点画布对比" },
  { slug: "pipedream-vs-zapier", a: "pipedream", b: "zapier", titleEn: "Pipedream vs Zapier", titleZh: "Pipedream 对比 Zapier", angleEn: "Production credit formula vs non-dev task tiers", angleZh: "生产积分公式与无代码任务档位对比" },
  { slug: "activepieces-vs-integrately", a: "activepieces", b: "integrately", titleEn: "Activepieces vs Integrately", titleZh: "Activepieces 对比 Integrately", angleEn: "Flat credit allowances vs annual task caps", angleZh: "固定积分额度与年付任务上限对比" },
  { slug: "inngest-vs-hookdeck", a: "inngest", b: "hookdeck", titleEn: "Inngest vs Hookdeck", titleZh: "Inngest 对比 Hookdeck", angleEn: "Full workflow executions vs event queueing gateway", angleZh: "完整工作流执行与事件排队中转对比" },
  { slug: "n8n-vs-zapier", a: "n8n", b: "zapier", titleEn: "n8n Cloud vs Zapier Pro", titleZh: "n8n 云端对比 Zapier 专业版", angleEn: "Unlimited steps per run vs 1 task per step", angleZh: "单次运行不限步骤与每步扣除任务对比" },
];

export const budgetScenarios: BudgetScenario[] = [
  { slug: "10k-runs-10-steps-zapier-vs-n8n", titleEn: "10k runs × 10 steps (100k tasks)", titleZh: "月 1 万次 × 10 步（10 万任务）", runsPerMonth: 10000, stepsPerRun: 10, cycle: "annual", focusSlugs: ["n8n", "activepieces", "latenode"], summaryEn: "At 10 steps per run, n8n Pro stays $50/mo while task-billed tools hit 100,000 units.", summaryZh: "每条流程 10 步时，n8n 专业版仅 50 美元/月，按任务平台需消耗 10 万额度。" },
  { slug: "500-runs-3-steps-solo", titleEn: "Solo founder: 500 runs × 3 steps", titleZh: "个人创业：500 次 × 3 步", runsPerMonth: 500, stepsPerRun: 3, cycle: "annual", focusSlugs: ["zapier", "activepieces", "ifttt"], summaryEn: "1,500 monthly tasks fit inside starter plans from $3.49 to $19.99/mo.", summaryZh: "每月 1,500 步可落入入门档位（3.49–19.99 美元/月）。" },
  { slug: "2k-runs-6-steps-smb", titleEn: "SMB ops: 2k runs × 6 steps", titleZh: "中小运营：2 千次 × 6 步", runsPerMonth: 2000, stepsPerRun: 6, cycle: "annual", focusSlugs: ["n8n", "integrately", "whalesync"], summaryEn: "12,000 total steps exceed Zapier's listed 2k Team cap while n8n Starter holds $20/mo.", summaryZh: "1.2 万步已超出入门任务档，n8n 入门版维持 20 美元/月。" },
  { slug: "5k-runs-6-steps-marketing", titleEn: "Marketing ops: 5k runs × 6 steps", titleZh: "市场运营：5 千次 × 6 步", runsPerMonth: 5000, stepsPerRun: 6, cycle: "annual", focusSlugs: ["integrately", "n8n", "activepieces"], summaryEn: "30,000 tasks test Integrately Growth ($99) against n8n Pro ($50).", summaryZh: "3 万任务下对比 Integrately 成长版（99 美元）与 n8n 专业版（50 美元）。" },
  { slug: "20k-runs-5-steps-agency", titleEn: "Automation agency: 20k runs × 5 steps", titleZh: "自动化代理：2 万次 × 5 步", runsPerMonth: 20000, stepsPerRun: 5, cycle: "annual", focusSlugs: ["n8n", "via-socket", "inngest"], summaryEn: "100k steps demonstrate how execution and tool-call pricing beat per-step markups.", summaryZh: "10 万步规模展示按执行与按千次调用的明显价差。" },
  { slug: "50k-runs-10-steps-scale", titleEn: "High scale: 50k runs × 10 steps", titleZh: "高频规模：5 万次 × 10 步", runsPerMonth: 50000, stepsPerRun: 10, cycle: "annual", focusSlugs: ["inngest", "via-socket", "node-red"], summaryEn: "At 500,000 monthly steps, self-hosting or event-driven pricing saves thousands annually.", summaryZh: "50 万步规模下，自建与事件执行计费每年可省数千美元。" },
  { slug: "1k-runs-20-steps-deep-flow", titleEn: "Deep workflow: 1k runs × 20 steps", titleZh: "深层流程：1 千次 × 20 步", runsPerMonth: 1000, stepsPerRun: 20, cycle: "annual", focusSlugs: ["n8n", "activepieces", "gumloop"], summaryEn: "20-step branching workflows turn 1,000 runs into 20,000 task charges.", summaryZh: "20 步复杂流程会让 1 千次运行变成 2 万任务扣费。" },
  { slug: "zero-budget-oss-stack", titleEn: "Zero-license self-hosted stack", titleZh: "零授权费自建方案", runsPerMonth: 10000, stepsPerRun: 10, cycle: "annual", focusSlugs: ["node-red", "kestra", "huginn"], summaryEn: "Compare Apache-2.0 and MIT workflow engines with $0 software license fees.", summaryZh: "对比 Apache-2.0 与 MIT 协议的零授权费工作流引擎。" },
  { slug: "webhook-100k-events", titleEn: "100k inbound webhook events/mo", titleZh: "月 10 万条入站 Webhook 事件", runsPerMonth: 100000, stepsPerRun: 1, cycle: "annual", focusSlugs: ["hookdeck", "svix", "inngest"], summaryEn: "Evaluate dedicated webhook queues versus general automation suites.", summaryZh: "对比专用事件队列与通用自动化平台在十万级消息下的费用。" },
  { slug: "record-sync-40k-credits", titleEn: "Two-way DB sync (40k credits/mo)", titleZh: "双向数据同步（4 万积分/月）", runsPerMonth: 10000, stepsPerRun: 4, cycle: "annual", focusSlugs: ["whalesync", "activepieces", "latenode"], summaryEn: "Check Whalesync's $40/mo formula against Activepieces Team and Latenode CPU metering.", summaryZh: "对比 Whalesync 40 美元公式与按积分、按算力计费方案。" },
  { slug: "ai-agent-15k-credits", titleEn: "AI agent workflows (15k credits)", titleZh: "智能流程（1.5 万积分/月）", runsPerMonth: 3000, stepsPerRun: 5, cycle: "annual", focusSlugs: ["gumloop", "lindy", "dify"], summaryEn: "Compare Gumloop Pro ($37), Lindy ($79.99), and self-hosted Dify.", summaryZh: "对比 Gumloop（37 美元）、Lindy（79.99 美元）与自建 Dify。" },
  { slug: "dev-team-50k-jobs", titleEn: "Dev team: 50k background jobs", titleZh: "研发团队：5 万次后台任务", runsPerMonth: 50000, stepsPerRun: 2, cycle: "annual", focusSlugs: ["inngest", "trigger-dev", "val-town"], summaryEn: "Inngest free covers 50k executions; check concurrency and seat limits next.", summaryZh: "Inngest 免费版覆盖 5 万次执行，重点核对并发与席位上限。" },
  { slug: "monthly-flex-2k-runs", titleEn: "Monthly billing (no annual lock-in)", titleZh: "纯月付弹性预算（2 千次 × 6 步）", runsPerMonth: 2000, stepsPerRun: 6, cycle: "monthly", focusSlugs: ["albato", "pipedream", "activepieces"], summaryEn: "Compare published monthly surcharges (17%–34%) when skipping annual contracts.", summaryZh: "测算放弃年付锁定期后的月付溢价（17%–34%）。" },
  { slug: "browser-rpa-30-hours", titleEn: "Browser RPA (~30 runtime hrs/mo)", titleZh: "浏览器自动化（月约 30 小时）", runsPerMonth: 6000, stepsPerRun: 6, cycle: "annual", focusSlugs: ["axiom-ai", "latenode", "windmill"], summaryEn: "Check Axiom.ai $50/mo 30-hour tier against metered CPU alternatives.", summaryZh: "对比 Axiom.ai 50 美元/30 小时档与按 CPU 秒计费。" },
  { slug: "lean-creator-1000-runs", titleEn: "Solo creator: 1k runs × 2 steps", titleZh: "个人创作者：1 千次 × 2 步", runsPerMonth: 1000, stepsPerRun: 2, cycle: "annual", focusSlugs: ["ifttt", "via-socket", "zapier"], summaryEn: "Stay under $5/mo at 2,000 lightweight monthly credits.", summaryZh: "轻量 2,000 次步骤场景下将月费控制在 5 美元以内。" },
  { slug: "revops-10k-runs-6-steps", titleEn: "RevOps CRM sync: 10k × 6 steps", titleZh: "销售运营同步：1 万次 × 6 步", runsPerMonth: 10000, stepsPerRun: 6, cycle: "annual", focusSlugs: ["n8n", "via-socket", "whalesync"], summaryEn: "60,000 monthly steps highlight n8n Pro's fixed $50 cap.", summaryZh: "6 万步规模凸显 n8n 专业版 50 美元封顶优势。" },
  { slug: "ecommerce-4k-orders-8-steps", titleEn: "Store orders: 4k runs × 8 steps", titleZh: "电商订单流：4 千次 × 8 步", runsPerMonth: 4000, stepsPerRun: 8, cycle: "annual", focusSlugs: ["n8n", "activepieces", "integrately"], summaryEn: "32,000 order-sync tasks push past standard 30k tiers.", summaryZh: "3.2 万次订单动作略超 3 万任务档，容易触发跳档。" },
  { slug: "saas-notifications-250k-msgs", titleEn: "250k webhook deliveries/mo", titleZh: "月 25 万条出站通知推送", runsPerMonth: 250000, stepsPerRun: 1, cycle: "annual", focusSlugs: ["svix", "hookdeck", "inngest"], summaryEn: "Svix Basic ($20 + $25 usage) vs Hookdeck Team ($39 base).", summaryZh: "对比 Svix 基础版叠加用量与 Hookdeck 团队版月费。" },
  { slug: "reporting-sync-1k-runs", titleEn: "BI & sheet refresh: 1k × 4 steps", titleZh: "报表定时刷新：1 千次 × 4 步", runsPerMonth: 1000, stepsPerRun: 4, cycle: "annual", focusSlugs: ["coupler-io", "whalesync", "albato"], summaryEn: "Evaluate scheduled refresh plans for finance and ops dashboards.", summaryZh: "评估财务与运营报表同步工具的年付方案。" },
  { slug: "rag-pipeline-20k-runs", titleEn: "AI RAG orchestration: 20k runs", titleZh: "AI 检索流程：月 2 万次运行", runsPerMonth: 20000, stepsPerRun: 4, cycle: "annual", focusSlugs: ["dify", "langflow", "trigger-dev"], summaryEn: "Keep orchestration license $0 via MIT/Modified Apache-2.0 while paying only LLM tokens.", summaryZh: "通过开源引擎省去编排月费，仅向模型接口按量付费。" },
  { slug: "enterprise-40k-runs-15-steps", titleEn: "Enterprise: 40k runs × 15 steps", titleZh: "企业级：4 万次 × 15 步", runsPerMonth: 40000, stepsPerRun: 15, cycle: "annual", focusSlugs: ["n8n", "windmill", "kestra"], summaryEn: "600k steps/mo push Cloud plans into $800/mo tiers or dedicated self-hosted clusters.", summaryZh: "60 万步规模进入 800 美元档或专有集群自建区间。" },
  { slug: "startup-pipedream-vs-n8n", titleEn: "Startup 5k runs × 4 steps", titleZh: "初创团队：5 千次 × 4 步", runsPerMonth: 5000, stepsPerRun: 4, cycle: "annual", focusSlugs: ["pipedream", "n8n", "activepieces"], summaryEn: "Compare Pipedream Startup ($99) vs n8n Pro ($50) with custom code steps.", summaryZh: "对比 Pipedream 创业版（99 美元）与 n8n 专业版（50 美元）。" },
  { slug: "interaction-bot-25k-steps", titleEn: "Bot interactions: 5k runs × 5 steps", titleZh: "机器人交互：5 千次 × 5 步", runsPerMonth: 5000, stepsPerRun: 5, cycle: "annual", focusSlugs: ["flowxo", "via-socket", "integrately"], summaryEn: "25,000 interactions compare Flow XO add-on packs ($35) vs Integrately Growth ($99).", summaryZh: "2.5 万次交互对比 Flow XO 叠加包（35 美元）与任务档位。" },
  { slug: "annual-renewal-audit-10k", titleEn: "Annual renewal audit (10k × 5)", titleZh: "年度续费审计（1 万次 × 5 步）", runsPerMonth: 10000, stepsPerRun: 5, cycle: "annual", focusSlugs: ["n8n", "activepieces", "latenode"], summaryEn: "Benchmark existing SaaS renewals at 50,000 monthly tasks.", summaryZh: "以月 5 万步为基准核查既有续费报价。" },
];

export const guides: GuideMeta[] = [
  {
    slug: "workflow-automation-pricing-models-2026",
    titleEn: "Workflow Automation & iPaaS Pricing Models (2026)",
    titleZh: "2026 年工作流自动化四种定价模式拆解",
    summaryEn: "Field breakdown of per-task, per-execution, compute-credit, and self-hosted open-source pricing across 27 live-verified platforms.",
    summaryZh: "结合 27 套实价核验模型，系统拆解按任务、按执行、算力积分与开源自建四类费用结构。",
    published: "2026-12-20",
    readMinutes: 9,
  },
  {
    slug: "tasks-vs-executions-multiplier-math",
    titleEn: "Tasks vs Executions: How Step Multipliers Inflate Bills",
    titleZh: "按任务与按执行计费：步骤倍率放大测算",
    summaryEn: "Exact math showing why 10-step workflows trigger 10x cost divergence between Zapier/Integrately and n8n/Inngest.",
    summaryZh: "定量对比 10 步流程在按任务扣费与按次执行之间的十倍级成本差距。",
    published: "2026-12-20",
    readMinutes: 8,
  },
  {
    slug: "self-hosted-ipaas-n8n-activepieces-tco",
    titleEn: "Self-Hosted Automation TCO & License Guide (n8n, Activepieces, Node-RED)",
    titleZh: "开源自建自动化成本与许可核查指南",
    summaryEn: "Compare Sustainable Use License (n8n), MIT core (Activepieces), Apache-2.0 (Node-RED, Kestra), and real server budgets.",
    summaryZh: "区分源码可用许可、MIT 核心与 Apache-2.0 协议，并核算自建托管综合预算。",
    published: "2026-12-20",
    readMinutes: 9,
  },
  {
    slug: "workflow-automation-migration-rfp-checklist",
    titleEn: "Workflow Automation Migration & RFP Checklist",
    titleZh: "自动化平台选型招标与迁移核对清单",
    summaryEn: "Check retry policies, secret storage, Git version control, annual lock-ins, and internal budgeting sign-off.",
    summaryZh: "核对重试机制、密钥托管、版本管理、年付条款与内部预算审批要点。",
    published: "2026-12-20",
    readMinutes: 8,
  },
];

const toolPaths = (catalogRaw as Array<{ slug: string }>).map((i) => `/tools/${i.slug}`);

export const publicPaths: string[] = [
  "/", "/compare", "/budget", "/guides", "/pricing", "/export", "/submit",
  "/account", "/privacy", "/terms", "/refund", "/media-credits",
  ...toolPaths,
  ...comparePairs.map((p) => `/compare/${p.slug}`),
  ...budgetScenarios.map((s) => `/budget/${s.slug}`),
  ...guides.map((g) => `/guides/${g.slug}`),
];
