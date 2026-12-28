import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SITE_URL, SITEMAP_ROUTES } from "./routes.ts";

describe("llms.txt", () => {
  it("lista em 'Páginas principais' exatamente as rotas do sitemap", () => {
    const txt = readFileSync("public/llms.txt", "utf8");
    const section = txt.split("## Páginas principais")[1].split("\n## ")[0];
    const urls = [...section.matchAll(/\]\((https?:[^)]+)\)/g)].map((m) => m[1]).sort();
    const expected = SITEMAP_ROUTES.map((r) => `${SITE_URL}${r.path}`).sort();
    assert.deepEqual(urls, expected);
  });
});
