import type { ProjectCardData } from "../types/ui";

/** Projetos (sem repetir, na ordem do ranking) que têm card no site. */
export function pickCards(cards: ProjectCardData[], hits: { projectSlug: string }[], max = 3): ProjectCardData[] {
  const out: ProjectCardData[] = [];
  for (const { projectSlug } of hits) {
    const card = cards.find((c) => c.hubSlug === projectSlug);
    if (card && !out.includes(card)) out.push(card);
    if (out.length === max) break;
  }
  return out;
}

/** Busca semântica no cortex via proxy do nginx (que fixa o escopo da superfície `unificando`). */
export async function searchCards(
  cards: ProjectCardData[],
  q: string,
  signal?: AbortSignal,
): Promise<ProjectCardData[]> {
  const res = await fetch(`/api/v1/search?q=${encodeURIComponent(q)}`, { signal });
  if (!res.ok) throw new Error(`search ${res.status}`);
  const body = (await res.json()) as { data?: { hits?: { projectSlug: string }[] } };
  return pickCards(cards, body.data?.hits ?? []);
}
