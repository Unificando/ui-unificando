import { TITLE_TO_HUB_SLUG } from "../constants/hub.ts";
import type { ProjectCardData } from "../features/home/components/ProjectCard";

// Cases dos projetos da vitrine, via proxy same-origin do nginx (que fixa surface=unificando).
export type CaseCard = { slug: string };

export type Case = {
  slug: string;
  title: string;
  category: string;
  tagline: string;
  seoDescription: string;
  techs: string[];
  liveUrl: string | null;
  githubUrl: string | null;
  overviewTitle: string;
  overview: string;
  featuresTitle: string;
  features: { title: string; description: string }[];
  caseStudy: { challenge: string; solution: string; result: string } | null;
  sections: { title: string; body: string }[];
};

async function getData<T>(url: string, signal?: AbortSignal): Promise<T | null> {
  const res = await fetch(url, { signal });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`status ${res.status}`);
  return ((await res.json()) as { data: T }).data;
}

export async function fetchCases(signal?: AbortSignal): Promise<CaseCard[]> {
  return (await getData<CaseCard[]>("/api/v1/cases", signal)) ?? [];
}

/** `null` quando o projeto não tem case publicado na vitrine. */
export function fetchCase(slug: string, signal?: AbortSignal): Promise<Case | null> {
  return getData<Case>(`/api/v1/cases/${encodeURIComponent(slug)}`, signal);
}

/** Marca os cards cujo projeto tem case publicado. */
export function applyCases(cards: ProjectCardData[], items: CaseCard[]): ProjectCardData[] {
  const slugs = new Set(items.map((i) => i.slug));
  return cards.map((c) => {
    const slug = TITLE_TO_HUB_SLUG[c.title];
    return slugs.has(slug) ? { ...c, caseSlug: slug } : c;
  });
}
