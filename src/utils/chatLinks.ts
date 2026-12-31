import type { ChatSource } from "./chat";
import type { CaseCard } from "./cases";

const BLOG_URL = "https://renatobezerra.com.br/blog/";

/** Rota aberta que o hub entende: só os cases (as páginas fixas dele são do portfólio, não deste site). */
export function chatPage(pathname: string, cases: CaseCard[]): string | undefined {
  const slug = pathname.match(/^\/projetos\/([^/]+)\/?$/)?.[1];
  const found = cases.find((c) => c.slug === slug);
  return found && `/projetos/${found.path}`;
}

/** Link da fonte citada: case aqui no site ou artigo no portfólio. O resto não tem página pública. */
export function sourceHref(source: ChatSource, cases: CaseCard[]): string | undefined {
  const found = source.route && cases.find((c) => c.path === source.route);
  if (found) return `/projetos/${found.slug}`;
  const post = source.path?.match(/^src\/content\/blog\/([a-z0-9-]+)\.md$/)?.[1];
  return post && `${BLOG_URL}${post}`;
}
