# Inventário de componentes do portal

Quantos componentes o portal AEM SPA tem, em que bloco EDS cada um vai parar e em que pé
está o porte. Este arquivo é o **plano vivo** da migração: a skill `insper-aem-to-eds` lê
aqui o próximo bloco e marca aqui o status. Achados de bugs do portal ficam nos registros
internos (`new-portal/.docs-internos/eds-port-poc/blocks/<bloco>/achados.md`), não aqui.

## Números

Contagem do `new-portal` em 03/12/2026.

| O quê | Quantidade | Onde |
| --- | --- | --- |
| Componentes AEM | **60** | `modules/app/src/main/content/jcr_root/apps/insper-portal/components` |
| Nós de definição (`.content.xml`) | 165 | idem |
| Diálogos (`_cq_dialog`) | 62 | idem |
| Arquivos HTL | 8 | idem: quase tudo é renderizado pelo React |
| Componentes React | 60 pastas, 406 arquivos fora de teste | `modules/frontend/src/components` |
| Sling Models | 107 classes | `modules/bundle/src/main/java/.../models` |
| Modelos de Content Fragment | 19 | `/conf/.../settings/dam/cfm/models` |

Os 60 componentes AEM se dividem assim:

| Destino | Blocos | Componentes AEM | Linhas de React | Parte do código |
| --- | --- | --- | --- | --- |
| Blocos simples | 11 | 14 | 3.733 | 9,5% |
| Blocos médios | 14 | 26 | 9.918 | 25,2% |
| Blocos complexos | 7 | 13 | 25.672 | 65,3% |
| Não viram bloco | — | 7 | — | — |
| **Total** | **32** | **60** | **39.323** | |

Linhas = código de produção do React de cada componente (sem testes), medido em
13/11/2026. Os 7 blocos complexos concentram dois terços do código: a estimativa da
migração depende deles, não da contagem de blocos.

## Progresso

| Status | Blocos | Componentes AEM | Linhas de React |
| --- | --- | --- | --- |
| ✅ portado e aprovado | 4 (`share`, `instagram-timeline`, `accordion`, `topics`) | 4 | 1.010 (2,6%) |
| 🔵 em andamento | 1 (`breadcrumb`) | 1 | 274 |
| 🟡 protótipo de medição, a refazer no padrão | 2 (`news`, `course-banner`) | 5 | 10.351 |
| ⬜ não começado | 25 | 43 | 27.688 |

Os quatro blocos prontos estão na `main` do `insper-eds`, com testes Playwright. Cada um
virou um padrão de porte, descrito na skill (`references/casos-resolvidos.md`).

Legenda: ⬜ não começado · 🔵 em andamento · 🟡 protótipo de medição (escrito, não
renderizado), precisa ser refeito no padrão da skill · ✅ portado, verificado no dev e
aprovado.

## Passo 0: fundação

| Item | Origem | Linhas | Status |
| --- | --- | --- | --- |
| Tokens e grade do portal | `_variables.styled.ts` + `_grid.style.ts` | 170 | 🔵 `styles/tokens.css` e [design system](../design-system/README.md) neste repo (03/12/2026); falta aplicar na base do site e nos blocos |
| Fontes (`.woff2`) | `base/fonts/` | — | 🔵 Inter e Playfair Display neste repo; GT Ultra Fine e Acumin aguardam a licença para a web |
| Primitivas compartilhadas | `MicroComponents/` (Buttons, Headings, Skeleton, CampaignTag…) | 2.490 | ⬜ portadas conforme os blocos pedirem |
| Ícones | `Icon/Icon.tsx` | 1.510 | ⬜ SVG sob demanda; hoje inline em cada bloco |
| Placeholders | — | — | 🟡 `scripts/placeholders.js` com fallback; a planilha no author ainda não existe |
| Testes | — | — | ✅ Playwright + `test/serve.mjs` no `insper-eds` |

## Blocos simples (11)

| # | Bloco | Componentes AEM | Linhas | Dados | Status |
| --- | --- | --- | --- | --- | --- |
| 1 | `share` | shareComponent | 148 | — | ✅ |
| 2 | `instagram-timeline` | timelineInstagram | 188 | backend (token) → servlet GET novo | ✅ |
| 3 | `accordion` | accordion | 213 | — | ✅ |
| 4 | `breadcrumb` | breadcrumb | 274 | árvore de páginas → derivada no browser | 🔵 |
| 5 | `generic-list` | genericList | 307 | — | ⬜ |
| 6 | `knowledge` | knowledge | 369 | GraphQL | ⬜ |
| 7 | `embed` | embed, embedCore | 452 | — | ⬜ |
| 8 | `topics` | topics | 461 | — | ✅ com autoria (Fase 2) |
| 9 | `columns` / seção | containergrid, spacer | 608 | — | ⬜ |
| 10 | `search-link` | searchExternalLink, searchResearchLink | 681 | — | ⬜ |
| 11 | `fragment` | fragments (XF) | 32 | nativo do EDS | ⬜ |

## Blocos médios (14)

| # | Bloco | Componentes AEM | Linhas | Dados | Status |
| --- | --- | --- | --- | --- | --- |
| 12 | `discipline-accordion` | disciplineAccordion | 328 | GraphQL | ⬜ |
| 13 | `banner-sidebar` | bannersidebar | 422 | — | ⬜ |
| 14 | `anchor-nav` | anchorNavigation | 477 | — | ⬜ |
| 15 | `tabs` | genericTab, genericTabV2 | 488 | — | ⬜ |
| 16 | `price-table` | pricetable | 556 | GraphQL | ⬜ |
| 17 | `cookie-consent` | cookieConsent | 572 | — | ⬜ |
| 18 | `webinar` | webinar | 596 | GraphQL | ⬜ |
| 19 | `course-search` | courseSearchBar | 647 | busca | ⬜ |
| 20 | `teacher` | teacher | 655 | CF resolvido no servidor ⚠️ | ⬜ |
| 21 | `whatsapp-button` | whatsapp-floating-button | 686 | — | ⬜ |
| 22 | `carousel` | carousel, carousel-ee | 740 | — | ⬜ |
| 23 | `footer` | footer, footerImage, footerLinks, footerQrCode, footerText | 797 | fragmento | ⬜ |
| 24 | `cards` | genericCard, genericCardContainer, featuredCard, featuredCardContainer, shortcutCards | 1.290 | — | ⬜ |
| 25 | `hero` | genericbanner, genericbanneritem, featuredBanner | 1.664 | — | ⬜ |

## Blocos complexos (7)

| # | Bloco | Componentes AEM | Linhas | Dados | Status |
| --- | --- | --- | --- | --- | --- |
| 26 | `genio` | genio (+ Wizard) | 1.155 | GraphQL | ⬜ |
| 27 | `instructors` | carouselinstructors | 1.322 | sem contrato de dados ⚠️ | ⬜ |
| 28 | `news` | news, newsList | 1.695 | GraphQL + busca | 🟡 só `newsList` |
| 29 | `events` | events, eventCarousel, eventDetails | 2.199 | `/bin/events` | ⬜ |
| 30 | `header` | header | 3.738 | sem contrato de dados ⚠️ | ⬜ |
| 31 | `search` | search, specificTabSearch | 6.907 | busca (proxy do motor externo) | ⬜ |
| 32 | `course-banner` | banner, banner-v2, banner-ee (+ CourseBox) | 8.656 | GraphQL | 🟡 caminho de CF |

⚠️ "Sem contrato de dados": o Sling Model monta os dados no servidor. O porte começa pela
leitura do model e do service (padrão do `instagram-timeline`).

## Não viram bloco (7)

| Componente AEM | Destino |
| --- | --- |
| `text`, `text-v2` | conteúdo padrão da seção |
| `redirect404` | `404.html` + regra de CDN |
| `structure` | morre com o SPA |
| `colorpicker` | widget de diálogo; vira variante de bloco quando necessário |
| `cf-auto-publish-settings`, `course-default-links` | configuração de autoria; ficam no AEM |

Também somem sem substituto as peças do SPA: `Page`, `Container`, `ExperienceFragment`,
`RouteHelper` e `Link`.

## Registro de aprovações

| # | Bloco | Aprovado em | Observações |
| --- | --- | --- | --- |
| 1 | `share` | 13/11/2026 | layout idêntico a PROD; sem model (nenhuma instância de PROD muda os textos); apelido `compartilhar` → `share` para instâncias antigas |
| 3 | `accordion` | 13/11/2026 | medidas e comportamento iguais a PROD; `<details name>` nativo; perde o `style` inline do richtext |
| 2 | `instagram-timeline` | 13/11/2026 | idêntico ao React original renderizado; servlet GET proposto (compila, não rodou no AEM) |
| 8 | `topics` | 16/11/2026 | igual a PROD a 1920/1440/375; vazio = etapas do processo seletivo (placeholders); Fase 2 com os campos do diálogo no mesmo dia (PR #4) |
