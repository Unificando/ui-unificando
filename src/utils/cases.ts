// Cases dos projetos da vitrine, via proxy same-origin do nginx (que fixa surface=unificando).
export type CaseCard = {
  slug: string;
  path: string;
  cardTitle: string;
  summary: string;
  techs: string[];
  status: string;
  liveUrl: string | null;
  githubUrl: string | null;
  tool: {
    order: number;
    name: string;
    description: string;
    npmUrl: string | null;
    githubUrl: string | null;
    docs: { href: string; label: string } | null;
  } | null;
};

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
  role: string | null;
  sidebarTitle: string;
  sidebar: { label: string; name: string }[];
  cards: {
    title: string;
    body: string | null;
    link: { href: string; label: string } | null;
    links: { href: string; label: string }[];
  }[];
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

// Uma busca por carga de página, compartilhada entre vitrine e chat; falha limpa o cache para tentar de novo.
let shared: Promise<CaseCard[]> | undefined;
export const loadCases = () =>
  (shared ??= fetchCases().catch((e) => {
    shared = undefined;
    throw e;
  }));

/** `null` quando o projeto não tem case publicado na vitrine. */
export function fetchCase(slug: string, signal?: AbortSignal): Promise<Case | null> {
  return getData<Case>(`/api/v1/cases/${encodeURIComponent(slug)}`, signal);
}
