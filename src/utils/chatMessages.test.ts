import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  MAX_PERSISTED_MESSAGES,
  STORAGE_KEY,
  cited,
  loadPersistedMessages,
  savePersistedMessages,
  type Message,
} from "./chatMessages.ts";

function fakeStore(initial?: string) {
  const data = new Map<string, string>(initial === undefined ? [] : [[STORAGE_KEY, initial]]);
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
}
const msg = (i: number, over: Partial<Message> = {}): Message => ({ id: `m${i}`, role: "user", text: `t${i}`, ...over });

describe("loadPersistedMessages", () => {
  it("JSON inválido, não-array ou storage vazio dão lista vazia", () => {
    assert.deepEqual(loadPersistedMessages(fakeStore("{nope")), []);
    assert.deepEqual(loadPersistedMessages(fakeStore('{"a":1}')), []);
    assert.deepEqual(loadPersistedMessages(fakeStore()), []);
  });

  it("descarta itens malformados, dá id ao que não tem e limita a 30", () => {
    const many = Array.from({ length: 40 }, (_, i) => msg(i));
    const out = loadPersistedMessages(fakeStore(JSON.stringify(many)));
    assert.equal(out.length, MAX_PERSISTED_MESSAGES);
    assert.equal(out.at(-1)?.id, "m39");

    const mixed = [null, 3, { role: "bot", text: "x" }, { role: "user", text: "" }, { role: "user", text: "ok" }];
    const kept = loadPersistedMessages(fakeStore(JSON.stringify(mixed)));
    assert.equal(kept.length, 1);
    assert.equal(typeof kept[0].id, "string");
  });

  it("storage que lança não quebra", () => {
    const boom = { getItem: () => { throw new Error("x"); }, setItem() {}, removeItem() {} };
    assert.deepEqual(loadPersistedMessages(boom), []);
  });
});

describe("savePersistedMessages", () => {
  it("ignora mensagens em branco e remove a chave quando não sobra nada", () => {
    const s = fakeStore();
    savePersistedMessages([msg(1), msg(2, { text: "  " })], s);
    assert.equal(JSON.parse(s.data.get(STORAGE_KEY)!).length, 1);
    savePersistedMessages([msg(3, { text: "" })], s);
    assert.equal(s.data.has(STORAGE_KEY), false);
  });

  it("guarda só as últimas 30", () => {
    const s = fakeStore();
    savePersistedMessages(Array.from({ length: 35 }, (_, i) => msg(i)), s);
    assert.equal(JSON.parse(s.data.get(STORAGE_KEY)!).length, MAX_PERSISTED_MESSAGES);
  });
});

describe("cited", () => {
  it("mantém só as fontes citadas no texto", () => {
    const src = [1, 2, 3].map((n) => ({ n, title: `s${n}`, heading: null }));
    assert.deepEqual(cited("veja [1] e [3].", src).map((s) => s.n), [1, 3]);
    assert.deepEqual(cited("sem citação", src), []);
  });
});
