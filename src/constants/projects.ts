import type { ProjectCardData } from "../types/ui";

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
