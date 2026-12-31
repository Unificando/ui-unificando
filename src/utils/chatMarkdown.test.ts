import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { isSafeHref, parseInline, parseMarkdown } from "./chatMarkdown.ts";

describe("chatMarkdown", () => {
  it("valida URLs seguras e bloqueia esquemas perigosos", () => {
    assert.equal(isSafeHref("https://unificando.com.br"), true);
    assert.equal(isSafeHref("http://example.com/a"), true);
    assert.equal(isSafeHref("/artigos/ia"), true);
    assert.equal(isSafeHref("mailto:oi@unificando.com.br"), true);
    assert.equal(isSafeHref("javascript:alert(1)"), false);
    assert.equal(isSafeHref("data:text/html,<script>alert(1)</script>"), false);
    assert.equal(isSafeHref("//evil.com/x"), false);
  });

  it("interpreta negrito, itálico, código inline, links e citações [n]", () => {
    const tokens = parseInline(
      "Veja **Unificando** em *ação* com `streamChat` [site](https://unificando.com.br) [1].",
    );
    assert.deepEqual(tokens, [
      { type: "text", value: "Veja " },
      { type: "bold", children: [{ type: "text", value: "Unificando" }] },
      { type: "text", value: " em " },
      { type: "italic", children: [{ type: "text", value: "ação" }] },
      { type: "text", value: " com " },
      { type: "code", value: "streamChat" },
      { type: "text", value: " " },
      { type: "link", label: "site", href: "https://unificando.com.br" },
      { type: "text", value: " " },
      { type: "citation", n: 1 },
      { type: "text", value: "." },
    ]);
  });

  it("desarma links com javascript: mantendo apenas o texto do rótulo", () => {
    const tokens = parseInline("[clique aqui](javascript:alert(1))");
    assert.deepEqual(tokens, [{ type: "text", value: "clique aqui" }]);
  });

  it("interpreta blocos de título, listas, citação e código", () => {
    const md = [
      "## Projetos",
      "",
      "- Item **um** [1]",
      "- Item dois",
      "",
      "1. Passo A",
      "2. Passo B",
      "",
      "> Nota importante",
      "",
      "```ts",
      "const x = 1;",
      "```",
    ].join("\n");

    const blocks = parseMarkdown(md);
    assert.equal(blocks.length, 5);
    assert.equal(blocks[0].type, "heading");
    assert.equal(blocks[1].type, "ul");
    assert.equal(blocks[2].type, "ol");
    assert.equal(blocks[3].type, "blockquote");
    assert.deepEqual(blocks[4], {
      type: "codeblock",
      lang: "ts",
      code: "const x = 1;",
    });
  });

  it("suporta bloco de código ainda aberto durante streaming", () => {
    const blocks = parseMarkdown("```js\nconsole.log('oi')");
    assert.deepEqual(blocks, [
      { type: "codeblock", lang: "js", code: "console.log('oi')" },
    ]);
  });
});
