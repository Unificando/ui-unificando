// Consentimento de analytics (LGPD): GTM/GA4 só carregam depois do "aceitar". Escolha guardada no navegador.
export type Consent = "granted" | "denied";

const KEY = "unificando:consent:v1";
const GTM_ID = "GTM-NV6BPT7T";
const GA_ID = "G-F0XYHKBGM1";
export const CONSENT_OPEN_EVENT = "unificando:consent-open";

export function getConsent(): Consent | null {
  try {
    const v = window.localStorage.getItem(KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null; // storage indisponível: trata como sem escolha (nada carrega)
  }
}

export function loadGoogleTags(): void {
  if (typeof document === "undefined" || window.__gtmLoaded) return;
  window.__gtmLoaded = true;
  window.dataLayer = window.dataLayer || [];
  // gtag.js exige o objeto `arguments`, não um array.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  function gtag(..._args: unknown[]) {
    // eslint-disable-next-line prefer-rest-params
    (window.dataLayer as unknown[]).push(arguments);
  }
  window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
  for (const src of [
    `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`,
    `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`,
  ]) {
    const s = document.createElement("script");
    s.async = true;
    s.src = src;
    document.head.appendChild(s);
  }
  gtag("js", new Date());
  gtag("config", GA_ID);
}

export function setConsent(value: Consent): void {
  try {
    window.localStorage.setItem(KEY, value);
  } catch {
    // sem storage: vale só nesta página
  }
  // Recusar depois de aceitar: desliga o GA4 já nesta página; o resto vale a partir do próximo carregamento.
  (window as unknown as Record<string, unknown>)[`ga-disable-${GA_ID}`] = value === "denied";
  if (value === "granted") loadGoogleTags();
}

/** Reabre o banner (link "Preferências de cookies" do rodapé). */
export function openConsentPreferences(): void {
  window.dispatchEvent(new Event(CONSENT_OPEN_EVENT));
}

declare global {
  interface Window {
    __gtmLoaded?: boolean;
  }
}
