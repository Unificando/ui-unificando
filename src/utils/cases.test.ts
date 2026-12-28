import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { applyCases } from "./cases.ts";

const SLUG: Record<string, string> = { "Med Unificando": "med-unificando", "MCP Med Unificando": "med-unificando", "Radar Unificando": "radar-unificando", "PDF Unificando": "pdf-unificando" };
const card = (title: string) => ({ title, hubSlug: SLUG[title], status: "No ar", statusColor: "", description: "", tags: [] });

describe("applyCases", () => {
  it("só o card cujo projeto tem case ganha caseSlug", () => {
    const out = applyCases([card("Radar Unificando"), card("PDF Unificando")], [{ slug: "radar-unificando" }]);
    assert.equal(out[0].caseSlug, "radar-unificando");
    assert.equal(out[1].caseSlug, undefined);
  });
});
