# Dados e Conteúdo — Unificando UI

> Onde cada conteúdo do site vive e como editá-lo. Guia de "o que aparece na página → qual arquivo mudar".

---

## 1. Princípio

O site separa **conteúdo** (dados) de **apresentação** (componentes). Texto, listas e links de produto ficam em arquivos de dados/constantes (`src/data/`, `src/constants/`); os componentes apenas renderizam. Para editar copy ou listas, quase sempre basta alterar um arquivo de dados — sem tocar no JSX.

---

## 2. Mapa: onde editar cada conteúdo

| O que aparece | Onde editar | Consumido por |
| ------------- | ----------- | ------------- |
| Capacidades do laboratório (6 itens com ícone/tag/título/descrição) | `src/data/capabilities.ts` → `LAB_CAPABILITIES` | `src/pages/Laboratory.tsx` (grid) |
| Capacidades resumidas da Home | `src/data/capabilities.ts` → `HOME_CAPABILITIES` | `src/features/home/components/CapabilitiesSection.tsx` |
| Áreas de P&D (4 itens) | `src/data/capabilities.ts` → `LAB_PD_AREAS` | `src/pages/Laboratory.tsx` |
| Módulos de Soluções | `src/data/capabilities.ts` → `SOLUTIONS_MODULES` | `src/features/home/components/SolutionsSection.tsx` |
| Projetos da vitrine (só fallback; a fonte é o hub) | `src/constants/projects.ts` → `PROJECTS` (status e cases reais vêm do hub — seção 4) | `ProjectsSection`, `NeedSearch`, `LinksPage`, `Footer` |
| Cases dos projetos (`/projetos/:slug`) | **hub (cortex)**, não neste repo | `ProjectCase` |
| Base de conhecimento do chat | **hub (cortex)** | `ChatWidget` |
| Textos e chaves do consentimento de cookies | `src/utils/consent.ts`, `ConsentBanner.tsx` | `Layout`, `Footer` |
| DevTools npm (`@unificando/prompts`, `@unificando/refina`) | `src/constants/devtools.ts` → `DEVTOOLS` | `src/features/home/components/DevToolsSection.tsx` |
| Servidores abertos (`MCP Med Unificando`) | `src/constants/devtools.ts` → `OTHER_TOOLS` (fallback) | `DevToolsSection` |
| WhatsApp / Instagram (número, handles, texto pré-pronto) | `src/constants/social.ts` → `CONTACT_INFO`, `SOCIAL_LINKS` | Header, Footer, LinksPage |
| Overlay de ruído (textura) | `src/constants/backgrounds.ts` → `NOISE_BACKGROUND` | Hero, CTA, Laboratory |
| Rotas, URL do site e rotas do sitemap | `src/routes.ts` → `ROUTES`, `SITE_URL`, `SITEMAP_ROUTES` | app, SEO, `generate-sitemap.js` |
| Texto de navegação (Início/Laboratório/Sobre) | `src/components/layout/Layout.tsx` → `navItems` | `Header` |
| Texto do SEO/JSON-LD de cada página | `<SEO ... />` em cada `src/pages/*.tsx` | — |
| `public/llms.txt` (resumo p/ LLMs; projetos vêm do hub via SSI, com este texto de fallback) | `public/llms.txt` | AI crawlers |
| `public/robots.txt`, `public/sitemap.xml` (gerado), `public/manifest.json` | arquivos estáticos + `scripts/generate-sitemap.js` | crawlers/PWA |

---

## 3. Dados centralizados em detalhe

### `src/data/capabilities.ts`

Define o tipo local `Capability` (`icon?`, `tag?`, `title`, `description`) e exporta:

- `LAB_CAPABILITIES` — 6 capacidades (IA Aplicada, Produtos Utilitários, Automação & Integrações, Desenvolvimento Web, Dados & Privacidade, Experimentação), cada uma com tag numerada ("01 • IA APLICADA"...).
- `HOME_CAPABILITIES` — versão resumida de 3 itens para a Home.
- `LAB_PD_AREAS` — 4 frentes de P&D ("Busca semântica 100% local", "Robustez contra prompt injection", "MCP + fontes oficiais", "Engenharia de custo de IA").
- `SOLUTIONS_MODULES` (tipo `SolutionModule`) — 2 módulos com `to: ROUTES.LAB`.

Os comentários do arquivo reforçam: "Laboratory, Home e Solutions consomem estas coleções para evitar dados duplicados espalhados entre componentes."

### `src/constants/devtools.ts`

- `DEVTOOLS: ProjectCardData[]` — cards dos pacotes npm (`@unificando/prompts`, `@unificando/refina`) com `status: "No ar"`, `statusColor: "bg-green-500"`, link e tags.
- `OPEN_SERVERS: ProjectCardData[]` — `MCP Med Unificando` (desativado; link para o GitHub).
- O tipo `ProjectCardData` vem de `src/features/home/components/ProjectCard.tsx`.

### `src/constants/social.ts`

- `CONTACT_INFO.whatsappNumber = "5581995557302"` — **fonte única** do número.
- `SOCIAL_LINKS.whatsapp = "https://wa.me/5581995557302"` e `SOCIAL_LINKS.instagram = "https://instagram.com/unificando.digital"`.

### `src/constants/backgrounds.ts`

- `NOISE_BACKGROUND` — data-URI SVG de ruído (`feTurbulence fractalNoise`) usado com `mix-blend-overlay` em Hero, CTA e Laboratory.

---

## 4. Vitrine (Home, `/laboratorio`, rodapé e `/links`)

Os cards vêm dos cases do hub (`GET /api/v1/cases`), convertidos por `src/utils/vitrine.ts`:

- **Projetos:** todo case que não é pacote npm, na ordem editorial (`order`).
- **Ferramentas:** cases com o bloco `tool` (pacotes npm e, na Home, o MCP e a extensão).

Título, resumo, links, tags e status são editados no case, no cortex. Um case novo na superfície `unificando` aparece sem mexer neste repo. `PROJECTS`, `DEVTOOLS` e `OTHER_TOOLS` (`src/constants/`) são só o fallback para o hub fora do ar.

---

## 5. Produtos e Contatos (fonte de verdade)

### Produtos (subdomínios)

| Produto | URL | Descrição (fonte: `llms.txt`) |
| ------- | --- | ----------------------------- |
| PDF Unificando | https://pdf.unificando.com.br | Suíte de 16 ferramentas PDF gratuitas com processamento efêmero — privacidade por design, sem cadastro |
| Med Unificando (desativado em dez/2026) | https://github.com/renatojuniordw/med-unificando | Busca semântica em linguagem natural sobre medicamentos intercambiáveis da ANVISA, embeddings 100% locais (ONNX), preços CMED |
| Radar Unificando | https://radar.unificando.com.br | Busca de vagas em tempo real (Gupy via MCP + InHire) com assistente de carreira IA: score ATS, currículo adaptado, recomendação de cursos |

> Os subdomínios **não** aparecem no `sitemap.xml` do site institucional (possuem sitemaps próprios); aparecem em `llms.txt` e no conteúdo das páginas.

### DevTools (npm)

- `@unificando/prompts` — biblioteca de prompts padronizados (auditoria, refatoração, testes, LGPD, SEO), via `npx`, agnóstica de stack/LLM.
- `@unificando/refina` — CLI que transforma ideias cruas em prompts de engenharia, com pipe para Claude Code e Gemini CLI.

### Contatos

- WhatsApp: `wa.me/5581995557302` (fonte única em `src/constants/social.ts`).
- Email: `contato@unificando.com.br` (aparece em `llms.txt` e páginas legais).
- Instagram: `@unificando.digital`.

---

## 6. Fluxo para editar conteúdo

1. Localize o conteúdo no mapa da seção 2.
2. Edite só o arquivo de dados/constante (valores, texto, links).
3. Se mudou rotas/listas, confira SEO (`docs/seo.md`) e sitemap.
4. Rode `npm run build` (regenera sitemap) e revise visualmente (`npm run dev`).

---

## 7. Links Relacionados

- [`architecture.md`](./architecture.md) — fluxo de dados e organograma de `src/`
- [`design-system.md`](./design-system.md) — como formatar visualmente novos cards/badges
- [`seo.md`](./seo.md) — `llms.txt`, sitemap e SEO por página