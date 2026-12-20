import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { estimateWorkflowCost, getBenchmarkStats, itemBySlug, items, pricedItems } from "../src/lib/catalog";
import { budgetScenarios, comparePairs, guides } from "../src/data/collections";

test("catalog has 150+ unique tools, 25+ priced models, and 100% existing local media", () => {
  assert.ok(items.length >= 150, `expected >=150 items, got ${items.length}`);
  assert.ok(pricedItems.length >= 25, `expected >=25 priced items, got ${pricedItems.length}`);
  const slugs = new Set(items.map((i) => i.slug));
  assert.equal(slugs.size, items.length);
  for (const it of items) {
    assert.ok(fs.existsSync(path.resolve("public", it.logo.replace(/^\//, ""))), `missing logo ${it.slug}`);
    assert.ok(fs.existsSync(path.resolve("public", it.preview.replace(/^\//, ""))), `missing preview ${it.slug}`);
  }
});

test("step-multiplier formulas match live-verified 2026 rates", () => {
  const zapier = itemBySlug.get("zapier")!;
  assert.equal(estimateWorkflowCost(zapier, 500, 1, "annual").monthlyUsd, 19.99);
  assert.equal(estimateWorkflowCost(zapier, 2000, 1, "annual").monthlyUsd, 69);
  assert.equal(estimateWorkflowCost(zapier, 2000, 6, "annual").overCap, true);

  const n8n = itemBySlug.get("n8n")!;
  assert.equal(estimateWorkflowCost(n8n, 2000, 6, "annual").monthlyUsd, 20);
  assert.equal(estimateWorkflowCost(n8n, 10000, 10, "annual").monthlyUsd, 50);
  assert.equal(estimateWorkflowCost(n8n, 40000, 20, "annual").monthlyUsd, 800);

  const ws = itemBySlug.get("whalesync")!;
  assert.equal(estimateWorkflowCost(ws, 10000, 4, "annual").monthlyUsd, 40);

  const pd = itemBySlug.get("pipedream")!;
  assert.equal(estimateWorkflowCost(pd, 2000, 6, "annual").monthlyUsd, 99);
  assert.equal(estimateWorkflowCost(pd, 2000, 6, "monthly").monthlyUsd, 150);

  const ap = itemBySlug.get("activepieces")!;
  assert.equal(estimateWorkflowCost(ap, 1000, 1, "monthly").monthlyUsd, 0);
  assert.equal(estimateWorkflowCost(ap, 2000, 5, "monthly").monthlyUsd, 20);

  const nr = itemBySlug.get("node-red")!;
  assert.equal(estimateWorkflowCost(nr, 50000, 20, "annual").monthlyUsd, 0);

  const st = getBenchmarkStats(2000, 6, "annual");
  assert.ok(st.lowestCost !== null && st.medianCost !== null && st.medianCost >= st.lowestCost);
});

test("collections reference only valid catalog slugs", () => {
  assert.equal(comparePairs.length, 28);
  assert.equal(budgetScenarios.length, 24);
  assert.equal(guides.length, 4);
  for (const p of comparePairs) {
    assert.ok(itemBySlug.has(p.a), `missing pair.a ${p.a}`);
    assert.ok(itemBySlug.has(p.b), `missing pair.b ${p.b}`);
  }
  for (const s of budgetScenarios) {
    for (const slug of s.focusSlugs) assert.ok(itemBySlug.has(slug), `missing scenario slug ${slug}`);
  }
});
