import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const mode = process.argv[2] || "verify";
const runner = fileURLToPath(new URL("../../directory-sites-docs/shared/site-verify-runner.mjs", import.meta.url));
const pw = fileURLToPath(new URL("../node_modules/playwright-core", import.meta.url));
const origin = process.env.SITE_ORIGIN || "https://flowpintail.windseed.app";

const opts =
  mode === "integration"
    ? ["--search-term", "Zapier", "--card-selector", "article.fp-row", "--compare-btn", "Compare", "--compare-bar", "Compare (2)", "--extra-route", "/tools/zapier", "--notfound-link", "Return to directory", "--playwright-path", pw]
    : ["--product-id", "flow-pintail-dir", "--brand", "FlowPintail", "--routes", "/,/zh,/ja,/de,/compare,/compare/zapier-vs-n8n,/budget,/budget/10k-runs-10-steps-zapier-vs-n8n,/guides,/guides/workflow-automation-pricing-models-2026,/pricing,/export,/submit,/account,/privacy,/terms,/refund,/media-credits,/tools/zapier,/tools/n8n,/tools/pipedream,/tools/activepieces"];

const result = spawnSync(process.execPath, [runner, mode, "--origin", origin, ...opts, ...process.argv.slice(3)], { stdio: "inherit" });
process.exit(result.status ?? 1);
