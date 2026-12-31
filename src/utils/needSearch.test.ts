import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { pickCards as pick } from "./needSearch.ts";
import { DEVTOOLS } from "../constants/devtools.ts";
import { PROJECTS } from "../constants/projects.ts";

const pickCards = (hits: { projectSlug: string }[], max?: number) => pick([...PROJECTS, ...DEVTOOLS], hits, max);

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
