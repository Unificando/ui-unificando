import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { toVitrine } from "./vitrine.ts";
import type { CaseCard } from "./cases.ts";

const card = (slug: string, extra: Partial<CaseCard> = {}): CaseCard => ({
  slug,
  path: slug,
  cardTitle: slug,
  summary: "resumo",
  techs: ["a", "b", "c", "d", "e"],
  status: "live",
  liveUrl: `https://${slug}.example`,
  githubUrl: null,
  tool: null,
  ...extra,
});
const tool = (order: number, extra = {}) => ({
  order,
  name: `tool ${order}`,
  description: "d",
  npmUrl: null,
  githubUrl: "https://github.com/x",
  docs: null,
  ...extra,
});

describe("toVitrine", () => {
  const v = toVitrine([
    card("radar", { tool: tool(4, { docs: { href: "https://store.example", label: "Loja" } }) }),
    card("med", { status: "disabled", liveUrl: null, githubUrl: "https://github.com/med", tool: tool(3) }),
    card("prompts", { tool: tool(1, { npmUrl: "https://npm.example" }) }),
  ]);

  it("pacote npm é ferramenta, não projeto; as outras ferramentas seguem a ordem do tool", () => {
    assert.deepEqual(v.projects.map((c) => c.title), ["radar", "med"]);
    assert.deepEqual(v.devtools.map((c) => c.link), ["https://npm.example"]);
    assert.deepEqual(v.servers.map((c) => [c.title, c.link, c.ctaLabel]), [
      ["tool 3", "https://github.com/x", "Ver no GitHub"],
      ["tool 4", "https://store.example", "Loja"],
    ]);
  });

  it("sem liveUrl aponta para o GitHub; status e tags vêm do hub", () => {
    const med = v.projects[1];
    assert.deepEqual(
      [med.link, med.ctaLabel, med.status, med.tags.length, med.caseSlug],
      ["https://github.com/med", "Ver no GitHub", "Desativado", 4, "med"],
    );
  });
});
