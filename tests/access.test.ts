import assert from "node:assert/strict";
import test from "node:test";
import { createApi } from "../src/worker/api";

const env = {
  DB: {
    prepare() {
      return { bind() { return this; }, async all() { return { results: [] }; }, async run() { return { success: true }; } };
    },
  } as unknown as D1Database,
  SITE_STAGE: "local",
};

test("health and sample export return 200", async () => {
  const app = createApi();
  const h = await app.request("/api/health", {}, env);
  assert.equal(h.status, 200);
  const d = (await h.json()) as { ok: boolean; productId: string; count: number; priced: number };
  assert.equal(d.ok, true);
  assert.equal(d.productId, "flow-pintail-dir");
  assert.ok(d.count >= 150 && d.priced >= 25);

  const s = await app.request("/api/export/sample?runs=2000&steps=6&cycle=annual", {}, env);
  assert.equal(s.status, 200);
  assert.match(s.headers.get("content-type") ?? "", /spreadsheetml\.sheet/);
});

test("cross-site POST returns 403 and empty logout returns 200", async () => {
  const app = createApi();
  const cs = await app.request("/api/metrics", { method: "POST", headers: { Origin: "https://evil.example", "Content-Type": "application/json" }, body: "{}" }, env);
  assert.equal(cs.status, 403);
  const lo = await app.request("/api/account/logout", { method: "POST" }, env);
  assert.equal(lo.status, 200);
});

test("protected endpoints gate unauthenticated callers with 401", async () => {
  const app = createApi();
  assert.equal((await app.request("/api/export/workbook", {}, env)).status, 401);
  assert.equal((await app.request("/api/submissions", {}, env)).status, 401);
});
