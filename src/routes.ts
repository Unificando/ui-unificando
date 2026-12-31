export const ROUTES = {
  HOME: "/",
  LAB: "/laboratorio",
  LEGACY_METHOD: "/metodo-unificando",
  ABOUT: "/sobre",
  LEGACY_CONTACT: "/contato",
  PRIVACY: "/privacidade",
  TERMS: "/termos",
  LINKS: "/links",
  PROJECT_CASE: "/projetos/:slug",
  LEGACY_SERVICES: "/servicos",
} as const;

export const SITE_URL = "https://unificando.com.br";

// Páginas públicas indexáveis: alimenta o sitemap (scripts/generate-sitemap.js) e é conferida contra o llms.txt em routes.test.ts.
export const SITEMAP_ROUTES = [
  { path: ROUTES.HOME, priority: "1.0", changeFreq: "weekly" },
  { path: ROUTES.LAB, priority: "0.9", changeFreq: "monthly" },
  { path: ROUTES.ABOUT, priority: "0.7", changeFreq: "monthly" },
  { path: ROUTES.PRIVACY, priority: "0.3", changeFreq: "yearly" },
  { path: ROUTES.TERMS, priority: "0.3", changeFreq: "yearly" },
] as const;
