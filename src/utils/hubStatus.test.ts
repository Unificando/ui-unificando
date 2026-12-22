import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { applyHubStatus } from "./hubStatus.ts";

const card = (title: string, status = "No ar") => ({ title, status, statusColor: "bg-green-500", description: "", tags: [] });

describe("applyHubStatus", () => {
  it("o status do hub vence o do código, inclusive no card do MCP", () => {
    const out = applyHubStatus(
      [card("Med Unificando"), card("MCP Med Unificando"), card("Radar Unificando")],
      [{ slug: "med-unificando", status: "disabled" }],
    );
    assert.deepEqual(out.map((c) => c.status), ["Desativado", "Desativado", "No ar"]);
    assert.equal(out[0].statusColor, "bg-slate-400");
  });

  it("status desconhecido ou projeto ausente no hub não altera o card", () => {
    const cards = [card("Radar Unificando", "Beta")];
    assert.deepEqual(applyHubStatus(cards, [{ slug: "radar-unificando", status: "???" }]), cards);
    assert.deepEqual(applyHubStatus(cards, []), cards);
  });
});
