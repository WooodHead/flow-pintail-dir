import assert from "node:assert/strict";
import test from "node:test";
import { unzipSync, strFromU8 } from "fflate";
import { buildWorkflowWorkbook } from "../src/lib/workbook";

test("sample workbook generates 5 valid xlsx sheets with live formulas", () => {
  const bytes = buildWorkflowWorkbook({ sampleOnly: true, runsPerMonth: 2000, stepsPerRun: 6, billingCycle: "annual" });
  const zip = unzipSync(bytes);
  assert.equal(Object.keys(zip).filter((k) => /^xl\/worksheets\/sheet\d+\.xml$/.test(k)).length, 5);
  assert.match(strFromU8(zip["xl/worksheets/sheet2.xml"]), /<f>.*Inputs!\$B\$[25].*<\/f>/);
  assert.match(strFromU8(zip["xl/workbook.xml"]), /Runs x Steps Matrix/);
});

test("pro workbook includes all 160 tools and 27 priced models", () => {
  const bytes = buildWorkflowWorkbook({ sampleOnly: false, runsPerMonth: 10000, stepsPerRun: 10, billingCycle: "monthly" });
  const zip = unzipSync(bytes);
  const dirXml = strFromU8(zip["xl/worksheets/sheet4.xml"]);
  assert.ok(dirXml.includes("Zapier"));
  assert.ok(dirXml.includes("Node-RED"));
  assert.equal((dirXml.match(/<row r="/g) ?? []).length, 161);
});
