import type { ProjectCardData } from "../types/ui";
import type { CaseCard } from "./cases";

// status do cortex (fonte da verdade) → rótulo e cor do card.
const STATUS: Record<string, { status: string; statusColor: string }> = {
  live: { status: "No ar", statusColor: "bg-green-500" },
  beta: { status: "Beta", statusColor: "bg-sky-500" },
  development: { status: "Em desenvolvimento", statusColor: "bg-amber-500" },
  maintenance: { status: "Em manutenção", statusColor: "bg-amber-500" },
  disabled: { status: "Desativado", statusColor: "bg-slate-400" },
};
// status que o site ainda não conhece: mostra o card sem afirmar que está no ar
const UNKNOWN = { status: "Em breve", statusColor: "bg-slate-400" };

export type Vitrine = {
  projects: ProjectCardData[];
  devtools: ProjectCardData[]; // pacotes npm
  servers: ProjectCardData[]; // demais ferramentas (MCP, extensão)
};

const base = (c: CaseCard) => ({
  ...(STATUS[c.status] ?? UNKNOWN),
  tags: c.techs.slice(0, 4),
  hubSlug: c.slug,
  caseSlug: c.slug,
});

function projectCard(c: CaseCard): ProjectCardData {
  return {
    ...base(c),
    title: c.cardTitle,
    description: c.summary,
    link: c.liveUrl ?? c.githubUrl ?? undefined,
    ctaLabel: !c.liveUrl && c.githubUrl ? "Ver no GitHub" : undefined,
  };
}

function toolCard(c: CaseCard): ProjectCardData {
  const t = c.tool!;
  return {
    ...base(c),
    title: t.name,
    description: t.description,
    link: t.npmUrl ?? t.docs?.href ?? t.githubUrl ?? undefined,
    ctaLabel: t.npmUrl ? undefined : (t.docs?.label ?? "Ver no GitHub"),
  };
}

/** Cases do hub (já na ordem editorial) → cards das seções do site. */
export function toVitrine(cases: CaseCard[]): Vitrine {
  const tools = cases.filter((c) => c.tool).sort((a, b) => a.tool!.order - b.tool!.order);
  return {
    projects: cases.filter((c) => !c.tool?.npmUrl).map(projectCard),
    devtools: tools.filter((c) => c.tool!.npmUrl).map(toolCard),
    servers: tools.filter((c) => !c.tool!.npmUrl).map(toolCard),
  };
}
