import { TITLE_TO_HUB_SLUG } from "../constants/hub.ts";
import type { ProjectCardData } from "../features/home/components/ProjectCard";

// status do cortex (fonte da verdade) → rótulo e cor do card.
const STATUS: Record<string, { status: string; statusColor: string }> = {
  live: { status: "No ar", statusColor: "bg-green-500" },
  beta: { status: "Beta", statusColor: "bg-sky-500" },
  development: { status: "Em desenvolvimento", statusColor: "bg-amber-500" },
  maintenance: { status: "Em manutenção", statusColor: "bg-amber-500" },
  disabled: { status: "Desativado", statusColor: "bg-slate-400" },
};

/** Sobrepõe status e cor pelos do cortex. Card sem projeto no hub, ou status desconhecido, fica como está. */
export function applyHubStatus(cards: ProjectCardData[], items: { slug: string; status: string }[]): ProjectCardData[] {
  const bySlug = new Map(items.map((i) => [i.slug, i.status]));
  return cards.map((card) => {
    const override = STATUS[bySlug.get(TITLE_TO_HUB_SLUG[card.title]) ?? ""];
    return override ? { ...card, ...override } : card;
  });
}

export async function fetchHubStatus(signal?: AbortSignal): Promise<{ slug: string; status: string }[]> {
  const res = await fetch("/api/v1/public/projects", { signal });
  if (!res.ok) throw new Error(`status ${res.status}`);
  return ((await res.json()) as { data?: { slug: string; status: string }[] }).data ?? [];
}
