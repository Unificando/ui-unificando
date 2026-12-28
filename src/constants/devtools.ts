import type { ProjectCardData } from "../types/ui";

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

export const OPEN_SERVERS: ProjectCardData[] = [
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
];