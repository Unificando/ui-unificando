import { HUB_SLUG_TO_TITLE } from "../constants/hub.ts";
import { DEVTOOLS } from "../constants/devtools.ts";
import { PROJECTS } from "../constants/projects.ts";
import type { ProjectCardData } from "../features/home/components/ProjectCard";

const CARDS = [...PROJECTS, ...DEVTOOLS];

/** Projetos (sem repetir, na ordem do ranking) que têm card no site. */
export function pickCards(hits: { projectSlug: string }[], max = 3): ProjectCardData[] {
  const out: ProjectCardData[] = [];
  for (const { projectSlug } of hits) {
    const card = CARDS.find((c) => c.title === HUB_SLUG_TO_TITLE[projectSlug]);
    if (card && !out.includes(card)) out.push(card);
    if (out.length === max) break;
  }
  return out;
}

/** Busca semântica no cortex via proxy do nginx (que fixa o escopo da superfície `unificando`). */
export async function searchCards(q: string, signal?: AbortSignal): Promise<ProjectCardData[]> {
  const res = await fetch(`/api/v1/search?q=${encodeURIComponent(q)}`, { signal });
  if (!res.ok) throw new Error(`search ${res.status}`);
  const body = (await res.json()) as { data?: { hits?: { projectSlug: string }[] } };
  return pickCards(body.data?.hits ?? []);
}
