import type { SiteLocale } from "./i18n-prefix-seo";
import type { Messages } from "./i18n/en";

export const CATEGORY_LABELS: Record<string, { en: string; zh: string }> = {
  "no-code-automation": { en: "No-code automation", zh: "无代码自动化" },
  "execution-oss": { en: "Execution & OSS", zh: "执行引擎与开源" },
  "developer-automation": { en: "Developer automation", zh: "开发者自动化" },
  "ai-workflow": { en: "AI workflow builders", zh: "智能流程编排" },
  "enterprise-ipaas": { en: "Enterprise iPaaS", zh: "企业集成平台" },
  "embedded-ipaas": { en: "Embedded iPaaS", zh: "嵌入式集成" },
  "webhook-glue": { en: "Webhook & API glue", zh: "事件与接口连接" },
  "data-sheet-sync": { en: "Data & sheet sync", zh: "表格与数据同步" },
  "browser-rpa": { en: "Browser & RPA", zh: "浏览器自动化" },
  "wordpress-automation": { en: "WordPress automation", zh: "建站插件联动" },
  "workspace-automation": { en: "Workspace automation", zh: "协作空间自动化" },
};

export function getCategoryLabel(key: string, fallback: string, locale: SiteLocale): string {
  const row = CATEGORY_LABELS[key];
  if (!row) return fallback;
  return locale === "zh" || locale === "zh-tw" ? row.zh : row.en;
}

export function getBillingModelLabel(model: string, t: Messages): string {
  if (model === "per-task") return t.modelTask;
  if (model === "per-execution") return t.modelExecution;
  if (model === "compute-credit") return t.modelCredit;
  if (model === "self-hosted-oss") return t.modelOss;
  return t.modelAll;
}

export function formatMoney(amount: number | null): string {
  if (amount === null || !Number.isFinite(amount)) return "—";
  if (amount === 0) return "$0";
  if (amount >= 1000) return `$${Math.round(amount).toLocaleString("en-US")}`;
  return Number.isInteger(amount) ? `$${amount}` : `$${amount.toFixed(2).replace(/\.00$/, "")}`;
}

export function formatTemplate(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
}
