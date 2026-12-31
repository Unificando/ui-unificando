import type { ProjectCardData } from "../types/ui";

// Fallback dos cards quando o hub não responde (a fonte é /api/v1/cases).
export const DEVTOOLS: ProjectCardData[] = [
  {
    title: "@unificando/prompts",
    hubSlug: "prompts",
    status: "No ar",
    statusColor: "bg-green-500",
    description:
      "Biblioteca de prompts padronizados para auditoria, refatoração, testes, segurança/LGPD e SEO. Agnóstica de stack e de LLM — via npx, sem instalação.",
    link: "https://www.npmjs.com/package/@unificando/prompts",
    tags: ["npm", "CLI", "Prompt Engineering"],
  },
  {
    title: "@unificando/refina",
    hubSlug: "refina",
    status: "No ar",
    statusColor: "bg-green-500",
    description:
      "CLI que transforma ideias cruas em prompts de engenharia, com pipe direto para Claude Code e Gemini CLI.",
    link: "https://www.npmjs.com/package/@unificando/refina",
    tags: ["npm", "CLI", "IA"],
  },
];

export const OTHER_TOOLS: ProjectCardData[] = [
  {
    title: "MCP Med Unificando",
    hubSlug: "med-unificando",
    status: "Desativado",
    statusColor: "bg-slate-400",
    description:
      "Servidor MCP desativado em dez/2026: expunha a base ANVISA/CMED como 12 ferramentas read-only para agentes de IA. Código aberto no GitHub.",
    link: "https://github.com/renatojuniordw/med-unificando",
    ctaLabel: "Ver no GitHub",
    tags: ["MCP", "Streamable HTTP", "Read-only"],
  },
  {
    title: "Extensão Radar",
    hubSlug: "radar-unificando-extension",
    status: "No ar",
    statusColor: "bg-green-500",
    description:
      "Side panel do Chrome para buscar vagas e acionar o assistente de carreira com IA sem sair do navegador. Disponível na Chrome Web Store.",
    link: "https://chromewebstore.google.com/detail/radar-unificando-%E2%80%94-an%C3%A1lis/kcbfealbhifapbhnlbajfgefafjiobdh",
    ctaLabel: "Instalar na Chrome Web Store",
    tags: ["Chrome MV3", "IA", "Chrome Web Store"],
  },
];
