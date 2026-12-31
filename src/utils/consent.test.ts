import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { getConsent, setConsent } from "./consent.ts";

function mockWindow(storage: Record<string, string> | "broken") {
  const localStorage =
    storage === "broken"
      ? {
          getItem() {
            throw new Error("blocked");
          },
          setItem() {
            throw new Error("blocked");
          },
        }
      : {
          getItem: (k: string) => storage[k] ?? null,
          setItem: (k: string, v: string) => void (storage[k] = v),
        };
  const win: Record<string, unknown> = { localStorage };
  Object.defineProperty(globalThis, "window", { value: win, configurable: true });
  return win;
}

describe("consent", () => {
  beforeEach(() => {
    Object.defineProperty(globalThis, "document", { value: undefined, configurable: true });
  });

  it("sem escolha salva retorna null", () => {
    mockWindow({});
    assert.equal(getConsent(), null);
  });

  it("valor inválido no storage é ignorado", () => {
    mockWindow({ "unificando:consent:v1": "talvez" });
    assert.equal(getConsent(), null);
  });

  it("guarda e lê a escolha; recusar desliga o GA4", () => {
    const win = mockWindow({});
    setConsent("denied");
    assert.equal(getConsent(), "denied");
    assert.equal(win["ga-disable-G-F0XYHKBGM1"], true);
    assert.equal(win.dataLayer, undefined); // nada de GTM sem aceite
  });

  it("aceitar marca o GA4 como ligado", () => {
    const win = mockWindow({});
    setConsent("granted");
    assert.equal(getConsent(), "granted");
    assert.equal(win["ga-disable-G-F0XYHKBGM1"], false);
  });

  it("storage bloqueado não quebra e conta como sem escolha", () => {
    mockWindow("broken");
    assert.equal(getConsent(), null);
    assert.doesNotThrow(() => setConsent("denied"));
  });
});
