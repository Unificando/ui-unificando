import path from "path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Espelha o nginx.conf em dev: mesmas rotas e mesmos parâmetros fixos (superfície `unificando`).
// Ideias e o resto da API do hub continuam fora. HUB_URL aponta para outro hub, se necessário.
const hub = process.env.HUB_URL ?? "http://localhost:11020";
const pin = (build: (path: string, q: URLSearchParams) => string) => ({
  target: hub,
  rewrite: (path: string) => {
    const u = new URL(path, "http://x");
    return build(u.pathname, u.searchParams);
  },
});

export default defineConfig({
  define: { __BUILD_DATE__: JSON.stringify(new Date().toISOString().slice(0, 10)) },
  server: {
    port: 11004,
    proxy: {
      "/api/v1/chat": { target: hub },
      "/api/v1/search": pin((_, q) => `/api/v1/search?surface=unificando&pageSize=10&q=${encodeURIComponent(q.get("q") ?? "")}`),
      "/api/v1/public/projects": pin(() => "/api/v1/public/projects?surface=unificando"),
      "/api/v1/cases": pin((p) => (p === "/api/v1/cases" ? `${p}?surface=unificando&pageSize=100` : `${p}?surface=unificando`)),
    },
  },
  plugins: [react()],
  build: {
    sourcemap: false,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});