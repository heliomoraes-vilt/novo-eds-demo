# Migração do portal AEM SPA (React) para EDS xwalk

Arquitetura da migração do portal Insper, hoje um SPA React no AEM as a Cloud Service, para
Edge Delivery Services com autoria no AEM pela Universal Editor. Este documento diz o que
muda em cada camada, em que ordem a migração anda e qual ferramenta entra em cada etapa. A
instalação e o uso das ferramentas estão em [tooling-ia.md](tooling-ia.md).

## Origem e destino

| Camada | Hoje: AEM SPA (`new-portal`) | Destino: EDS xwalk (este repo) |
| --- | --- | --- |
| Renderização | React 16 no SPA Editor (`aem-react-editable-components`, `model.json`, `react-router`) | HTML do servidor, decorado por blocos em JS puro (`scripts/aem.js`), sem build |
| Componente | Componente React + `.style.tsx` + Sling Model + `_cq_dialog` (≈60 componentes, ≈107 Sling Models) | Bloco `blocks/<bloco>/` com `.js`, `.css` e `_<bloco>.json` |
| Autoria | SPA Editor e diálogos | Universal Editor; models agregados em `component-*.json` por `npm run build:json` |
| Dados do servidor | Sling Model resolve CF, GraphQL e árvore de páginas | Campo autorado, endpoint publicado lido no browser, ou valor fixo no bloco ([ADR 0002](../adr/0002-reescrever-componentes-react-como-blocos.md)) |
| Header e footer | Experience Fragments | Fragmentos `/nav` e `/footer`, blocos `header` e `footer` |
| Estilo | `styled-components`, tema por contexto | CSS escopado em `.<bloco>`, tokens em `styles/styles.css`, tema claro/escuro por variáveis |
| Textos fixos | No código React | Tabela de placeholders por idioma (`/<lang>/placeholders.json`), com o texto do portal como fallback |
| Entrega | Publish + Dispatcher + CDN da Adobe | CDN do `aem.live` (`*.aem.page` / `*.aem.live`), domínio por CDN próprio |
| Código | GitLab (Artemis) → Cloud Manager | GitHub + AEM Code Sync: merge na `main` publica o código |
| Conteúdo | `/content/insper-portal` | Árvore do site EDS no mesmo AEM, carregada por pacote gerado pelo conversor |

A decisão de manter a autoria no AEM está no [ADR 0001](../adr/0001-autoria-no-aem-com-universal-editor.md).

## Fluxo

```mermaid
flowchart LR
  subgraph Origem
    SPA[new-portal<br/>React + Sling Models]
    PKG[(Pacote de conteúdo<br/>/content/insper-portal)]
    PROD[PROD<br/>www.insper.edu.br]
  end
  subgraph Destino
    REPO[Repo EDS xwalk<br/>blocks/ models/]
    AUTHOR[AEM author<br/>Universal Editor]
    EDS[aem.page / aem.live]
  end
  SPA -- leitura + grafo --> REPO
  PROD -- referência visual --> REPO
  PKG -- conversor tools/page-port --> AUTHOR
  REPO -- Code Sync --> EDS
  AUTHOR -- franklin.delivery --> EDS
```

O código do bloco vem do repo; o conteúdo vem do author. As duas metades só se encontram
no preview (`https://{branch}--{repo}--{owner}.aem.page/{path}`), e é lá que um bloco é dado
como pronto.

## Unidades e ordem

A migração anda em duas unidades, cada uma com a sua skill Insper:

- **Bloco**: um componente do portal vira um bloco (`insper-aem-to-eds`, versionada em
  `.claude/skills/` deste repo). Fase 1 é visual, sem autoria; Fase 2 traz os campos do
  diálogo quando uma página precisa deles. Cada porte parte do bloco já portado mais
  parecido.
- **Template**: as páginas de um template são convertidas em lote a partir do pacote de
  conteúdo (`insper-aem-page-to-eds`), só com blocos já portados.

Ondas:

1. **Onda 0, fundação.** Trazer a base xwalk para este repo: `models/`, `component-*.json`,
   `scripts/editor-support.js`, `eslint-plugin-xwalk`, `merge-json-cli` e o hook de
   `build:json`; conectar o repo ao author; Playwright e `test/serve.mjs`; grade e tokens do
   portal, com as cores e os ícones primeiro (`colors` e `Icon()` estão entre os nós mais
   ligados do grafo da origem); placeholders; `header` e `footer`. O `insper-eds` já fez cada um desses passos e
   serve de referência (`docs/porte-aem-eds.md`, `scripts/block-fields.js`). Os tokens
   já estão aqui ([design system](../design-system/README.md)); falta aplicá-los à base
   do site.
2. **Ondas por template.** O inventário do pacote (`inventario.py`) diz quais blocos cada
   template usa. A ordem é a de páginas destravadas por bloco portado. O plano vivo é o
   [inventário de componentes](inventario-componentes.md): os 60 componentes do portal em
   32 blocos, com o tamanho e o status de cada um.
3. **Corte.** Redirects, `sitemap`, `robots`, metadados de SEO, analytics (hoje
   AppMeasurement, carregado no `delayed.js`), congelamento de conteúdo e carga do delta.

Um bloco ou template está pronto quando renderiza no preview igual a PROD, a 1440px e a
375px, e quando `npm run lint` e `npm test` passam.

## Ferramentas por etapa

| Etapa | O que sai | Ferramenta |
| --- | --- | --- |
| Entender a origem | Dependências do componente, quem usa o Sling Model, de onde vem o dado | Graphify sobre o código do `new-portal`; MCP do AEM para ler páginas, CF e modelos |
| Medir a referência | `referencia.md` com medidas e estados | Claude in Chrome contra PROD; Figma MCP quando houver design (`get_design_context`, `get_variable_defs`) |
| Requisitos | Entendimento confirmado, termos no `GLOSSARY.md`, decisões em `docs/adr/` | `grilling`, `domain-modeling`; `/wayfinder` quando há neblina |
| Spec e tickets | `.scratch/<esforço>/spec.md` e `issues/NN-*.md` | `/to-spec`, `/to-tickets` (só o dev dispara) |
| Contrato de autoria | `_<bloco>.json` com definição, model e filtro | Adobe `ue-component-model`, `content-modeling` |
| Implementação | Bloco e teste no mesmo commit | `/implement` → `tdd`; Adobe `building-blocks`, `testing-blocks` |
| Header e marca | `header` 1:1 com PROD, tokens de marca | Adobe `migrate-header`, `brand-setup` |
| Revisão | Relatório de revisão | `code-review` (Matt Pocock) e `code-review` da Adobe |
| PR | Corpo com antes/depois e link do preview | `pr` |
| Páginas | Pacote de conteúdo, relatório de páginas | `insper-aem-page-to-eds` |

As skills de importação da Adobe (`page-import`, `scrape-webpage`, `generate-import-html`)
geram HTML para Document Authoring. Aqui elas servem para analisar uma página de PROD quando
não há pacote de conteúdo; o conteúdo que vai ao author sai do conversor.

## Guardrails

- **Escrita no author** é ambiente compartilhado: o MCP do AEM lê livre, pede confirmação
  para escrever e não exclui ([ADR 0003](../adr/0003-mcp-do-aem-le-livre-escreve-com-confirmacao.md)).
  Pacote só é instalado pelo dev.
- **Dado pessoal**: pacotes de conteúdo e backups ficam numa pasta do scratchpad, nunca no
  repo, e não entram no Graphify. O grafo é só de código.
- **Tudo que é commitado é servido** no `aem.live`. Arquivos de apoio vão para o
  `.hlxignore` (dotfiles, `*.md`, `test/` e `graphify-out/` já estão).
- `scripts/aem.js` é do fornecedor e não é editado.

## Decisões em aberto

| # | Decisão | Recomendação |
| --- | --- | --- |
| 1 | **Repo de destino.** Metade decidida em 03/12/2026: a `insper-aem-to-eds` aceita qualquer repo EDS xwalk da migração (o `insper-eds` hoje, este repo depois da Onda 0) e está versionada aqui. Falta a `insper-aem-page-to-eds`, que ainda exige uma sessão no `insper-eds` e só existe em `~/.claude/skills/` de quem a mantém. | Versionar a `insper-aem-page-to-eds` do mesmo jeito |
| 2 | **Convivência.** Corte único ou por caminho, com a CDN mandando as rotas migradas ao EDS e o resto ao AEM. | Por caminho, template a template |
| 3 | **Configuração do site.** `fstab.yaml` (como o `insper-eds`) ou serviço de configuração em `tools.aem.live` (o `AGENTS.md` dá o `fstab.yaml` como aposentado). | Serviço de configuração |
| 4 | **Content Fragments.** Ler no browser por consulta persistida publicada, ou levar os valores para campos do bloco. | Por bloco, na entrevista do porte |
| 5 | **Busca.** O portal tem servlet de busca e motor externo; o EDS não tem servidor. | Wayfinder dedicado |
