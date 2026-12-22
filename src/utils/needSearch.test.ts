import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { pickCards } from "./needSearch.ts";

describe("pickCards", () => {
  it("mapeia projetos do hub para cards, sem repetir, na ordem do ranking", () => {
    const titles = pickCards([
      { projectSlug: "radar-unificando" },
      { projectSlug: "radar-unificando" },
      { projectSlug: "prompts" },
    ]).map((c) => c.title);
    assert.deepEqual(titles, ["Radar Unificando", "@unificando/prompts"]);
  });

  it("ignora projetos sem card e respeita o máximo", () => {
    assert.deepEqual(pickCards([{ projectSlug: "oferticando" }]), []);
    const all = ["pdf-unificando", "med-unificando", "radar-unificando", "refina"].map((projectSlug) => ({ projectSlug }));
    assert.equal(pickCards(all, 2).length, 2);
  });
});
