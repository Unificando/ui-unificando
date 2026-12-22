// slug do projeto no cortex → título do card no site. Projetos fora do mapa não têm card e são ignorados.
export const HUB_SLUG_TO_TITLE: Record<string, string> = {
  "pdf-unificando": "PDF Unificando",
  "med-unificando": "Med Unificando",
  "radar-unificando": "Radar Unificando",
  "radar-unificando-extension": "Extensão Radar",
  prompts: "@unificando/prompts",
  refina: "@unificando/refina",
};

// título do card → slug no cortex (inclui cards que não são o "principal" do projeto).
export const TITLE_TO_HUB_SLUG: Record<string, string> = {
  ...Object.fromEntries(Object.entries(HUB_SLUG_TO_TITLE).map(([slug, title]) => [title, slug])),
  "MCP Med Unificando": "med-unificando",
};
