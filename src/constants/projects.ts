import type { ProjectCardData } from "../types/ui";

// PROJECTS é só o fallback: a vitrine vem de /api/v1/cases.

/** Card de projeto no ar e com link (rodapé e /links). */
export const isLive = (p: ProjectCardData) => Boolean(p.link) && p.status === "No ar";

export const PROJECTS: ProjectCardData[] = [
  {
    title: "PDF Unificando",
    hubSlug: "pdf-unificando",
    status: "No ar",
    statusColor: "bg-green-500",
    description:
      "Suíte de 16 ferramentas PDF gratuitas — comprimir, juntar, converter, dividir e mais.",
    link: "https://pdf.unificando.com.br",
    tags: ["Next.js", "PDF-lib"],
  },
  {
    title: "Med Unificando",
    hubSlug: "med-unificando",
    status: "Desativado",
    statusColor: "bg-slate-400",
    description:
      "Consulta de medicamentos intercambiáveis da ANVISA com busca semântica por IA local e MCP Server. Desativado em dez/2026, em caráter preventivo; código aberto no GitHub.",
    link: "https://github.com/renatojuniordw/med-unificando",
    ctaLabel: "Ver no GitHub",
    tags: ["Next.js", "IA", "ANVISA", "MCP"],
  },
  {
    title: "Radar Unificando",
    hubSlug: "radar-unificando",
    status: "No ar",
    statusColor: "bg-green-500",
    description:
      "Busca de vagas em tempo real (Gupy + InHire, todas as áreas) com IA: score ATS, currículo adaptado e recomendação de cursos.",
    link: "https://radar.unificando.com.br",
    tags: ["Next.js", "MCP", "IA"],
  },
];
