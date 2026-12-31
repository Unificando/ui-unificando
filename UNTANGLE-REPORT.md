# Relatório de Untangle — ui-unificando

- Commit analisado: `6e69839` (branch `feat/integracao-cortex`, com working tree sujo: 22 arquivos modificados, `.github/` e `security-headers.conf` não rastreados)
- Data: 2026-12-28
- Stack: React 19 + Vite 6 + TS 5.8 + Tailwind 4, servido por nginx em Docker, com proxy para o hub (cortex)

## 1. Resumo executivo

**Veredito: base saudável e pequena.** São 97 arquivos rastreados e 4.523 linhas em `src`/`scripts`/`.github`. Sem ciclos de dependência. `tsc`, `eslint` e `node --test` passam (22/22). A dívida real está em **fatos que vivem em vários lugares sem o código mostrar** (categoria L), não em acoplamento estrutural.

Três maiores riscos:
1. **Status e slug de projeto vivem em quatro lugares** (`constants/projects.ts`, `constants/hub.ts`, `public/llms.txt`, o hub) e o card é ligado ao hub **pelo título exibido**. Renomear um card quebra o vínculo em silêncio (P-001, P-002).
2. **Lista de rotas e URL do site duplicadas em 6 lugares**. O Git confirma: `llms.txt` + `sitemap.xml` mudam juntos 7 vezes em 60 commits (P-003, P-004).
3. **`ChatWidget.tsx` tem 790 linhas e nenhum teste de componente**. É o único ponto do site com custo de LLM, estado assíncrono e foco/acessibilidade (P-008).

**Por onde começar:** R-01 (chave de slug no card) e R-02 (fonte única de rotas). Os dois são esforço P e não mudam contrato externo.

**Esforço total estimado (estimativa, não medida):** 3 a 5 dias de uma pessoa para as ondas 1 e 2.

## 2. Escopo, método e limites

Padrões da Fase 0 assumidos (sem interação possível): base inteira, profundidade padrão, sem seções extras, código gerado e vendor fora, relatório em `UNTANGLE-REPORT.md`.

| Item | Cobertura |
|---|---|
| Lido por inteiro | `ChatWidget.tsx` (trechos de JSX por grep), `chat.ts`, `chatMarkdown.ts`, `ChatMessageContent.tsx`, `consent.ts`, `analytics.ts`, `hubStatus.ts`, `cases.ts`, `needSearch.ts`, `useHubStatus.ts`, `router`, `routes.ts`, `Layout`, `SEO`, `ProjectCase`, `NotFound`, `ErrorBoundary`, `ConsentBanner`, `ProjectCard`, `Home`, `constants/*`, `nginx.conf`, `security-headers.conf`, `Dockerfile`, `docker-compose.yml`, `vite.config.ts`, `ci.yml`, `index.html`, `robots.txt`, `sitemap.xml`, `llms.txt` (início), testes `needSearch`/`hubStatus`/`cases` |
| Amostrado | `Header`, `Footer`, `LinksPage` (só por grep de imports e uso) |
| **Não lido** | `About`, `Laboratory`, `PrivacyPolicy`, `TermsOfService`, seções da Home além de `SolutionsSection` (cabeçalho), `Dockerfile` além do necessário, `docs/*` (só conferi nomes citados), `.agents/`, `.ag-kit-backups/` (ignorados pelo Git) |
| Executado | `npx tsc --noEmit` (ok), `npx eslint .` (sem saída = limpo), `node --test` (22 testes, 22 ok, 0 pulados). Todos locais e sem efeito colateral |
| Não executado | `npm run build` (escreve `public/sitemap.xml` e `dist/`), `npm audit` (rede), Docker/nginx |

Hipóteses: o hub (`hub-api:11020`) existe como descrito nos comentários do `nginx.conf`. Não o inspecionei.

A Fase 6 (verificação independente por subagentes) **não foi feita**, porque você não pediu subagentes. Fiz uma releitura manual das evidências no lugar. Os itens de confiança M/B estão marcados e merecem essa checagem antes de executar.

## 3. Painel de saúde

| Métrica | Valor medido | Leitura |
|---|---|---|
| Arquivos rastreados / linhas (`src`+`scripts`+`.github`) | 97 / 4.523 | pequena |
| Maior arquivo | `ChatWidget.tsx` 790 | 17% do código do app num arquivo |
| Ciclos de dependência | 0 (por leitura dos imports; sem ferramenta de grafo) | ok |
| Casos especiais (C) | 5 (P-011 a P-015) | baixo |
| Duplicações (L) | 7 (P-001 a P-007) | ponto fraco |
| Testes | 22, 0 pulados, 0 instáveis | ok, mas só `utils/` |
| Testes de componente | 0 | lacuna |
| tsc / eslint | limpos | ok |
| Arquivos tocados por mudança típica | "adicionar página": 5 (ver P-003); "mudar status de projeto": 3 a 4 (P-001) | meta: 1 |

## 4. Rede de segurança

| Área | Classe | Por quê |
|---|---|---|
| `utils/` (SSE, markdown, consent, analytics, cases, hubStatus, needSearch) | **Forte** | 7 arquivos de teste, lógica pura |
| `ChatWidget` (estado, foco, persistência, aborto) | **Ausente** | 0 testes, 790 linhas |
| Páginas e seções da Home | **Ausente** | só `tsc` e lint protegem |
| `nginx.conf` / CSP / headers | **Ausente** | nenhum teste de config; só a CI de build |
| `scripts/generate-sitemap.js` | **Ausente** | sem teste |

CI (`.github/workflows/ci.yml`): lint, tsc, test, build. Está **não rastreada** no Git hoje.

Consequência: mudanças em `utils/` e nas constantes podem começar já. Qualquer mexida no `ChatWidget` exige antes um teste de caracterização (Onda 0 parcial, R-06).

## 5. Mapa da base

Módulos:
- `pages/`: 8 páginas, 4 lazy mais `Home` eager
- `features/home/components/`: 9 seções
- `components/common` (ChatWidget, ConsentBanner, SEO, ErrorBoundary…), `components/layout`
- `utils/` (lógica pura + fetch ao hub), `constants/` (dados), `data/` (conteúdo)
- `router/` + `routes.ts`

Dependências (por leitura de imports): `pages` → `components`/`utils`/`constants`. `utils/hubStatus`, `utils/cases` e `utils/needSearch` importam **tipo** de `features/home/components/ProjectCard` (direção invertida, ver P-009). Sem ciclos.

Hotspots e co-mudança (últimos 60 commits, `git log --name-only`):

| Vezes | Par | Comentário |
|---|---|---|
| 7 | `router/index.tsx` + `routes.ts` | esperado |
| 7 | `public/llms.txt` + `public/sitemap.xml` | **link oculto** (P-003) |
| 7 | `index.html` + `Footer.tsx` | sem dependência visível (P-007) |
| 6 | `Hero` + `LinksPage` | CTA duplicado em duas telas (ver nota em §12) |

Observação: vários pares do topo envolvem páginas já removidas (`ContactForm`, `HowItWorks`, `Contact`). Reflete a limpeza recente, não o estado atual.

## 6. Achados

Formato: ID | Cat | arquivo:linha | descrição | evidência | confiança | impacto se ignorar.

### L — links ocultos

| ID | Local | Descrição | Evidência | Conf. | Impacto |
|---|---|---|---|---|---|
| P-001 | `src/constants/projects.ts:6-8,19-20` ↔ `src/utils/hubStatus.ts:7-13` ↔ `public/llms.txt` (bloco fallback do projeto "Med") | Status ("No ar", "Desativado") e cor existem no código **e** no hub. O hub sobrepõe depois da carga, então o HTML inicial e o fallback mostram o valor do código | `projects.ts:19` "Desativado" repetido na descrição "Desativado em dez/2026"; `llms.txt` repete o mesmo texto; `hubStatus.test.ts` testa exatamente a divergência | A | Hub fora do ar mostra status velho; três textos para atualizar quando o estado muda |
| P-002 | `src/utils/needSearch.ts:12`, `src/utils/hubStatus.ts:17`, `src/utils/cases.ts:44` | O card é ligado ao projeto do hub **pelo título de exibição** (`TITLE_TO_HUB_SLUG[card.title]`, `c.title === HUB_SLUG_TO_TITLE[slug]`) | `constants/hub.ts:2-15` mantém dois mapas inversos; "MCP Med Unificando" entra por exceção manual (`hub.ts:14`) | A | Renomear um título quebra status, case e busca sem erro de tipo nem de teste |
| P-003 | `src/routes.ts`, `scripts/generate-sitemap.js:5-11`, `public/llms.txt` ("Páginas principais"), `src/components/layout/Layout.tsx:11-15`, `src/router/index.tsx`, `nginx.conf` (redirects legados) | A lista de páginas vive em 6 lugares | `generate-sitemap.js` repete caminhos como strings; co-mudança `llms.txt`+`sitemap.xml` = 7 | A | Página nova some do sitemap ou do `llms.txt` sem aviso |
| P-004 | `src/components/common/SEO.tsx:13` vs `SEO.tsx:55-56`, `Home.tsx:31,41,47,52`, `PrivacyPolicy.tsx:186`, `generate-sitemap.js:3`, `index.html` | A URL do site é `VITE_SITE_URL` em um ponto e literal `https://unificando.com.br` em outros 5 | grep `unificando.com.br` em `src/` | A | Build de staging com `VITE_SITE_URL` gera canonical de staging e JSON-LD de produção |
| P-005 | `src/utils/consent.ts:5-6` ↔ `security-headers.conf` (CSP) | IDs de GTM/GA4 e hosts permitidos na CSP precisam andar juntos; nada os liga | CSP libera `googletagmanager.com` e `google-analytics.com` | M | Trocar o provedor de tag falha só em produção (CSP bloqueia) |
| P-006 | `vite.config.ts:6-26` ↔ `nginx.conf:64-144` | O proxy de dev "espelha" o nginx à mão (mesmas rotas e parâmetros fixos) | Comentário em `vite.config.ts:3`; nginx fixa `surface=unificando`, vite repete | A | Rota nova no nginx funciona em produção e dá 404 no dev local, ou o contrário |
| P-007 | `index.html` ↔ `SEO.tsx` ↔ `Home.tsx` | Título, descrição, OG e Twitter existem no HTML estático e de novo no Helmet; a descrição da Home é copiada literalmente | `Home.tsx:22` e `index.html:9` iguais | A | Texto muda em um lado só; o crawler que não roda JS vê outro |

### N — links desnecessários

| ID | Local | Descrição | Evidência | Conf. | Impacto |
|---|---|---|---|---|---|
| P-008 | `src/components/common/ChatWidget.tsx:1-790` | Componente "deus": persistência em sessionStorage, stream SSE, foco/trap, scroll, cópia, feedback, citações e ~400 linhas de JSX | `loadPersistedMessages`/`savePersistedMessages` (l.56-94) e o efeito de foco (l.189-227) não dependem de React | A | Qualquer mudança no chat exige ler 790 linhas; 0 testes de componente |
| P-009 | `utils/hubStatus.ts:2`, `utils/cases.ts:2`, `utils/needSearch.ts:4` → `features/home/components/ProjectCard` | Camada `utils` importa tipo de um componente de UI (estável depende de volátil) | `import type { ProjectCardData }` | A | Mover o componente quebra a lógica pura. Só tipo, risco baixo |
| P-010 | `src/utils/needSearch.ts:6` | `CARDS = [...PROJECTS, ...DEVTOOLS]` não inclui `OPEN_SERVERS`, enquanto `Home.tsx:16` junta `DEVTOOLS` + `OPEN_SERVERS` | Duas definições de "todos os cards" | M | O card "MCP Med Unificando" (se vive em `OPEN_SERVERS`) nunca aparece na busca. **Não confirmei** o conteúdo de `OPEN_SERVERS` |

### S — excesso

Nenhum achado com prova. `ChatIcons.tsx` exporta 15 ícones e usei 13 no widget; os dois restantes (`ChatBubbleIcon`, `CloseIcon`/`SendIcon`) aparecem em usos que não verifiquei por completo. **Suspeito, não removível** sem busca de referências.

### C — casos especiais

| ID | Local | Descrição | Evidência | Conf. | Impacto |
|---|---|---|---|---|---|
| P-011 | `src/components/layout/Layout.tsx:19,28,33,36` | `isLinksPage` esconde Header, Footer e chat: requisito "página sem chrome" modelado como `if` por rota | 4 usos de `isLinksPage` | A | Segunda página sem chrome vira mais `if`s |
| P-012 | `src/constants/hub.ts:14` | "MCP Med Unificando" mapeado à mão ao slug `med-unificando` | comentário "inclui cards que não são o principal" | A | Mesma causa de P-002 |
| P-013 | `src/pages/Home.tsx:32-33` | `datePublished` e `dateModified: "2026-12-28"` fixos no JSON-LD | literal | A | `dateModified` envelhece e passa informação falsa a buscadores |
| P-014 | `src/pages/ProjectCase.tsx:24-25` | Erro de rede do hub renderiza `NotFound` (mesma tela de "case inexistente") | `state === "error" \|\| !state.data` | A | Hub fora do ar parece "página não existe" (e o nginx devolve 200, ver §11) |
| P-015 | `src/components/layout/Footer.tsx:14-15` e `src/pages/LinksPage.tsx:13` | Filtro `p.link && p.status === "No ar"` repetido, comparando string de exibição | duas cópias idênticas | A | Troca de rótulo de status zera as duas listas |

## 7. Mudanças recomendadas

Fórmula: `prioridade = (alavanca × confiança) ÷ (esforço + risco)`; conf A=3 M=2 B=1; esforço P=1 M=2 G=3; risco B=1 M=2 A=3.

**R-01 — Dar a cada card um `slug` do hub e parar de casar por título**
Resolve: P-002, P-012, P-010 (em parte).
Por quê: o que muda junto (card e projeto do hub) passa a ser um campo só. Some o mapa duplo.
Antes → Depois: `ProjectCardData` ganha `hubSlug?: string`. `HUB_SLUG_TO_TITLE`/`TITLE_TO_HUB_SLUG` saem. `applyHubStatus`, `applyCases` e `pickCards` buscam por `card.hubSlug`. O card do MCP recebe `hubSlug: "med-unificando"`.
O que mexe: `ProjectCard.tsx` (tipo), `constants/*.ts`, 3 utils, 3 testes. API pública, esquema e contrato externo: não.
Risco B | Esforço P | Alavanca 4 | Conf. A | Prioridade (4×3)÷(1+1) = **6,0**
Como verificar: os 3 testes existentes continuam passando, com fixtures trocadas. Adicionar caso "título renomeado, slug igual".
Depende de: nada. Se ignorar: renomear um card quebra status e case sem alarme.

**R-02 — Uma fonte para rotas e para a URL do site**
Resolve: P-003, P-004, P-013 (em parte).
Antes → Depois: `routes.ts` passa a incluir `{ path, priority, changeFreq, inSitemap }` para as rotas públicas e `SITE_URL`. `generate-sitemap.js` importa de lá (Node 22+ lê `.ts` com `--experimental-strip-types`; checar). `SEO.tsx`, `Home.tsx` e `PrivacyPolicy.tsx` leem `SITE_URL`. `llms.txt` segue estático, com um teste que compara as URLs da seção "Páginas principais" com as rotas.
O que mexe: `routes.ts`, script, 3 TSX, 1 teste novo. Nenhum contrato externo.
Risco B | Esforço P | Alavanca 4 | Conf. A | Prioridade **6,0**
Como verificar: `npm run build` gera `sitemap.xml` idêntico ao atual; teste novo verde.
Depende de: nada. Se ignorar: página nova esquecida no sitemap.

**R-03 — Tipar o estado do projeto em vez de comparar a string "No ar"**
Resolve: P-001 (parcial), P-015.
Antes → Depois: `ProjectCardData.status` vira `{ state: "live"|"beta"|…, label }` (as chaves já existem em `hubStatus.ts:7-13`). Footer e LinksPage filtram por `state === "live"`. O texto "Desativado em dez/2026…" sai da `description` e vai para um campo de nota.
Não resolve a duplicação com `llms.txt`: o fallback fica manual (anotar em P-001).
Risco B | Esforço M | Alavanca 3 | Conf. A | Prioridade (3×3)÷(2+1) = **3,0**
Depende de: R-01. Se ignorar: cada mudança de estado pede edição em 3 lugares.

**R-04 — Gerar o proxy do vite a partir de uma tabela de rotas**
Resolve: P-006. Esforço M, risco B, alavanca 2, conf. M → (2×2)÷(2+1) = **1,3**.
Antes → Depois: uma tabela `{ rota, alvo, query fixa }` num módulo que o `vite.config.ts` lê. O `nginx.conf` continua à mão. Só reduz metade do problema. Alternativa mais barata: um teste que parseia as `location` do nginx e compara as rotas com as do vite.
Dependência: nenhuma. Se ignorar: divergência dev/prod ocasional.

**R-05 — Mover `ProjectCardData` para `src/types/`**
Resolve: P-009. Esforço P, risco B, alavanca 2, conf. A → (2×3)÷(1+1) = **3,0**. Só mover o tipo e reexportar. Faça junto com R-01.

**R-06 — Caracterizar e fatiar o `ChatWidget`**
Resolve: P-008.
Antes → Depois: 1) extrair `chatStorage.ts` (load/save, puro, testável); 2) extrair `useChat()` (ask, abort, rate, retry); 3) mover o JSX do cabeçalho e da lista de mensagens para componentes. Sem criar abstração nova além disso.
Exige testes de caracterização antes do passo 2 (Onda 0 parcial): `loadPersistedMessages` com JSON inválido, limite de 30, `cited()`.
Risco M | Esforço M | Alavanca 3 | Conf. M | Prioridade (3×2)÷(2+2) = **1,5**
Se ignorar: o chat segue sendo o ponto mais caro de mexer e o único com custo de LLM.

**R-07 — `ProjectCase` separar erro de rede de "não existe"**
Resolve: P-014. Esforço P, risco B, alavanca 2, conf. A → **3,0**. Estado `error` mostra mensagem "Não consegui carregar agora" com botão de tentar de novo, e só 404 real cai no `NotFound`.

**R-08 — Layout por "variante" em vez de `isLinksPage`**
Resolve: P-011. Alavanca 1, só vale se surgir uma segunda página sem chrome. **Não fazer agora** (ver §10).

**R-09 — JSON-LD: trocar `dateModified` fixo por data de build**
Resolve: P-013. `define` do Vite com a data do build. Esforço P, risco B, alavanca 1, conf. A → **1,5**.

## 8. Roteiro de execução

**Por onde começar:** R-01 junto com R-05, depois R-02. É meio dia a um dia, só toca TypeScript puro com testes já existentes, não muda API, esquema nem contrato externo, e elimina a fragilidade de maior impacto silencioso (renomear um card). Ganho: o vínculo card ↔ hub deixa de depender de um texto de exibição.

| Onda | Itens | Ponto de parada seguro | Como medir sucesso |
|---|---|---|---|
| 0 | testes de caracterização do `ChatWidget` (persistência, `cited`) | testes novos verdes, widget intacto | testes 22 → ≥ 28 |
| 1 | R-01, R-05, R-02, R-07 | após cada R-xx, com tsc, lint e testes verdes | duplicações de mapa/URL: 0; `sitemap.xml` idêntico ao atual |
| 2 | R-03, R-06 | após R-03; R-06 passo a passo | `ChatWidget.tsx` < 300 linhas (meta) |
| 3 | R-04 | — | divergência dev/prod coberta por teste |
| 4 | R-09 (R-08 só se necessário) | — | — |

## 9. Ganhos rápidos

R-01, R-05, R-02, R-07, R-09. Todos esforço P e risco B.

## 10. Não mexer / descartado

- **R-08** (variantes de layout): um único caso hoje; abstração de uso único.
- **Ícones de `ChatIcons.tsx`**: não removi nada sem busca completa de referências (suspeito, ver §6 S).
- **Gerar `llms.txt` a partir das rotas no build**: o arquivo já é parcialmente dinâmico (SSI do nginx com fallback). Gerar de novo acrescenta um pipeline; o teste de R-02 resolve o risco.
- **Trocar `node --test` por vitest**: funciona e é nativo; sem ganho.
- **Dividir `PrivacyPolicy.tsx` (247 linhas)**: conteúdo estático, não lido por inteiro.
- **`nginx.conf`, `security-headers.conf`, `Dockerfile`, `docker-compose.yml`**: bem comentados, headers repetidos por design (comentário do arquivo explica o `add_header` por location), `read_only`, `cap_drop: ALL`, usuário não-root. Não tocar.

## 11. Bugs e riscos encontrados fora do escopo

Não são refatoração. Verificar antes de qualquer onda.

1. **Soft-404 no nginx** (`nginx.conf:41-45`, `try_files ... /index.html`): qualquer URL inexistente e `/projetos/<slug-inexistente>` devolvem HTTP 200. O `NotFound` usa `noindex`, o que mitiga, mas o status HTTP continua 200. Confiança M (não testei com o container no ar).
2. **Rate limit só no chat** (`nginx.conf:2,56`): `/api/v1/search` (busca semântica no hub, possivelmente com embedding) e `/api/v1/cases` não têm `limit_req`. Se o hub paga custo por busca, vale um limite. Confiança M, depende do hub.
3. **Dois carregamentos de tag** (`consent.ts:29-33`): carrega `gtm.js` **e** `gtag.js` com `config` do GA4. Se o contêiner GTM também tiver uma tag GA4, há contagem dupla. Confiança B, depende da config do GTM, que não vi.
4. **`ErrorBoundary` empilha `js_error` no `dataLayer` antes do consentimento** (`ErrorBoundary.tsx:27`). O comentário diz que só chega ao GA4 após aceite. Isso vale para o GTM (que só carrega depois), mas **ao aceitar, o histórico enfileirado é enviado**. Mensagens truncadas em 200 caracteres. Verificar se isso é aceitável na Política de Privacidade.
5. **`AnimatePresence` sem `key` no filho** (`router/index.tsx:41-43`): o filho direto é o `Suspense`, a `key` está em `Routes`. Animações de saída podem não rodar. Confiança B, não testei visualmente.
6. **`.agents/` no `.gitignore`, mas `git status` mostra um arquivo staged como deletado** (`.agents/rules/especialistaemtrafego.md`): arquivos antes rastreados. Confirmar a intenção.
7. **Local vs CI**: `node --test` varre `.agents/hooks/tests/antigravity.test.mjs` na sua máquina; na CI (clone limpo) esse teste não existe. Contagem de testes difere entre os dois ambientes.
8. **Working tree sujo**: `.github/`, `security-headers.conf` e 22 arquivos modificados sem commit. O `Dockerfile` copia `security-headers.conf`, então um build a partir do último commit **falha**.

## 12. Perguntas em aberto

1. O hub é a fonte da verdade do status de projeto (comentário em `hubStatus.ts`)? Se sim, posso remover o status do código em vez de só tipá-lo (R-03)?
2. `OPEN_SERVERS` está incluído de propósito de fora da busca (P-010)?
3. O contêiner GTM já tem tag GA4? (item 3 de §11)
4. `Hero` e `LinksPage` compartilham CTAs (co-mudança 6x). É duplicação ou página irmã de propósito?
5. O hub tem limite próprio para `/search` e `/cases`?

## 13. Guia para quem for executar

- Branch dedicada a partir de um commit que inclua `.github/` e `security-headers.conf` (item 8 de §11).
- Um R-xx por commit. `npx tsc --noEmit && npx eslint . && node --test` verdes antes e depois.
- Para R-02, comparar `public/sitemap.xml` gerado com o atual (`git diff` vazio).
- Para R-06, não começar sem os testes de caracterização.
- Critério de saída da Onda 1: zero mapas título↔slug, zero `https://unificando.com.br` literal fora de `routes.ts`/`index.html`/`llms.txt`.
- Repetir as métricas do §3 ao final.

## Apêndice A. Evidências detalhadas

- Co-mudança: pares com ≥ 6 ocorrências nos últimos 60 commits (lista em §5).
- Testes: `src/utils/{analytics,cases,chat,chatMarkdown,consent,hubStatus,needSearch}.test.ts`, 22 casos.
- Rotas em 6 lugares (P-003): `src/routes.ts`, `src/router/index.tsx`, `src/components/layout/Layout.tsx:11-15`, `scripts/generate-sitemap.js:5-11`, `public/llms.txt`, `nginx.conf:30-38`.

## Apêndice B. Comandos usados

```
git log --name-only --pretty=format: | grep -v '^$' | sort | uniq -c | sort -rn | head
git log --name-only --pretty=format:'--' -n 60   # agregado por par de arquivos (awk)
find src scripts .github -type f | xargs wc -l | sort -rn
npx tsc --noEmit
npx eslint .
node --test
grep -rnE "<símbolo>" src --include='*.ts' --include='*.tsx'
```
