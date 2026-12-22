import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createSseParser, toChatEvent } from "./chat.ts";

describe("chat SSE", () => {
  it("monta eventos mesmo com pedaços cortados no meio", () => {
    const got: string[] = [];
    const push = createSseParser((e, d) => got.push(`${e}|${d}`));
    push('event: token\ndata: {"t":"ol');
    push('á"}\n\nevent: done\r\ndata: {}\r\n\r\n');
    assert.deepEqual(got, ['token|{"t":"olá"}', "done|{}"]);
  });

  it("converte eventos do hub e ignora lixo", () => {
    assert.deepEqual(toChatEvent("token", '{"t":"x"}'), { type: "token", text: "x" });
    assert.deepEqual(toChatEvent("sources", '{"sources":[{"n":1,"title":"A","heading":null}]}'), {
      type: "sources",
      sources: [{ n: 1, title: "A", heading: null }],
    });
    assert.equal(toChatEvent("token", "não é json"), null);
    assert.equal(toChatEvent("desconhecido", "{}"), null);
  });
});
