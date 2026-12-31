import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { chatPage, sourceHref } from "./chatLinks.ts";
import type { CaseCard } from "./cases.ts";

const cases = [{ slug: "radar-unificando", path: "unificando/radar" }] as CaseCard[];
const source = { n: 1, title: "t", heading: null };

describe("chatLinks", () => {
  it("só a página de um case conhecido vira `page`", () => {
    assert.equal(chatPage("/projetos/radar-unificando", cases), "/projetos/unificando/radar");
    for (const path of ["/", "/sobre", "/projetos/nao-existe"]) assert.equal(chatPage(path, cases), undefined);
  });

  it("linka case e artigo; fonte sem página pública fica sem link", () => {
    assert.equal(sourceHref({ ...source, route: "unificando/radar" }, cases), "/projetos/radar-unificando");
    assert.equal(sourceHref({ ...source, path: "src/content/blog/rag.md" }, cases), "https://renatobezerra.com.br/blog/rag");
    assert.equal(sourceHref({ ...source, path: "docs/ARCH.md", route: "cliente/x" }, cases), undefined);
  });
});
