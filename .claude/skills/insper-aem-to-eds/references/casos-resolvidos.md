# Casos resolvidos

Os blocos já portados são os **casos-modelo** do porte. Antes de entrevistar o dev
sobre um bloco novo, achar o caso mais parecido: ele já traz a forma do model, as
decisões que costumam se repetir, o corte de tickets e a seam de teste. Na entrevista,
cada decisão herdada do caso vira uma pergunta curta ("como no `accordion`?"), não uma
discussão do zero.

Onde está cada caso:

- **Código e testes:** `main` do `insper-eds`, em `blocks/<bloco>/` (`<bloco>.js`,
  `<bloco>.css`, `_<bloco>.json`) e `test/e2e/<bloco>.spec.js`. O markup real do author
  está em `test/eds-port.html`.
- **Spec, referência e decisões:** `.scratch/porte-<bloco>/` do `insper-eds` (a partir
  do `topics`; os três primeiros são anteriores ao fluxo do Matt Pocock).
- **Registro com medidas e achados do portal:**
  `new-portal/.docs-internos/eds-port-poc/blocks/<bloco>/` (`PORTE.md`, `achados.md`).
  Achados não saem dali.

## Qual caso usar

| O componente novo… | Caso-modelo |
| --- | --- |
| não tem valor que alguma instância de PROD mude; o comportamento vem de bibliotecas | [`share`](#share) |
| recebe dados montados no Sling Model (service, token, API externa) | [`instagram-timeline`](#instagram-timeline) |
| tem uma lista autorada (multifield) e estado de abrir e fechar | [`accordion`](#accordion) |
| mostra um conteúdo padrão quando vazio, tem itens e um diálogo grande | [`topics`](#topics) |
| deriva os dados da própria página ou da árvore, sem autoria | [`breadcrumb`](#breadcrumb-em-andamento) |

Um componente pode combinar dois casos: o `teacher` tem dados do servidor
(`instagram-timeline`) e lista de itens (`accordion`). Usar os dois.

## Números para estimar

Tamanho na `main` do `insper-eds` em 03/12/2026.

| Bloco | React original | Porte (js + css) | Razão | Model (`_<bloco>.json`) | Testes |
| --- | --- | --- | --- | --- | --- |
| `share` | 148 (≈430 com o que importa) | 175 + 118 | 1,98 (≈0,68 contra o que executa) | 18 | 5 |
| `instagram-timeline` | 188 | 116 + 61, mais servlet de 76 | 0,94 | 39 | 10 |
| `accordion` | 213 | 97 + 111 | 0,98 | 88 | 7 |
| `topics` (Fases 1 e 2) | 461 | 251 + 305 | 1,21 | 149 | 33 |

Leitura: a razão fica perto de 1 quando o original não terceiriza nada. Sobe até 2
quando o original usa bibliotecas (`react-share`, Tippy, o sprite do `Icon`), porque o
comportamento delas vira código do bloco. Dados do servidor somam um servlet à parte,
pequeno quando o service já é isolado. O model cresce com os campos da Fase 2, não com
a Fase 1.

## `share`

Porte #1, aprovado em 13/11/2026. Origem `components/ShareComponent/`.

- **Model:** nenhum. Definição só com `template.name` `Share`, no filtro da seção.
  Nenhuma instância de PROD muda o texto, o tooltip ou o id, então nada virou campo.
- **Decisões:** `react-share` trocado por `<button>` + `window.open` com as mesmas URLs e
  tamanhos de popup; tooltip do Tippy trocado por balão em CSS (perde o flip perto da
  borda, desvio aceito); os 6 SVGs do sprite inline no bloco; `aria-label` em cada rede
  e `role="status"` no balão; URL lida no clique.
- **Lição do dev:** o bloco subiu com `template.name` `Compartilhar` e deu 404 em
  `/blocks/compartilhar/` no author. A correção foi o nome certo mais um apelido em
  `LEGACY_BLOCK_NAMES` (`scripts/scripts.js`), para as instâncias já inseridas
  renderizarem sem reedição. O recuo da grade do portal (1512px, 24/48/96px) fica no
  wrapper do bloco.
- **Testes:** posição e tamanho dos 6 itens, URLs das redes com `window.open`
  interceptado, abrir e fechar do balão (clique, clique fora, Esc), mobile sem
  overflow.
- **Use como modelo quando** o componente for um widget fixo da página, sem nada que
  varie entre instâncias, ou quando a maior parte do trabalho for trocar uma biblioteca
  React por HTML e CSS nativos.

## `instagram-timeline`

Porte #2, aprovado em 13/11/2026. Origem `components/TimelineInstagram/`.

- **Model:** `source` (fixo em `/bin/insper/instagram-timeline`) e `id`. Os posts não
  são autorados.
- **Decisões:** o token da Meta continua no AEM. Um servlet GET fino expõe o service que
  já existia (`/bin/insper/instagram-timeline.<lang>.json`, idioma como seletor para
  cachear no dispatcher e no CDN), e o bloco busca nele depois do `decorate`. Idioma
  pela URL (`/en/`). Qualquer resposta fora do contrato (menos de 4 posts, HTTP de erro,
  HTML, JSON sem `posts`) remove o bloco, como o `null` do React. Padrão detalhado em
  [dados-do-servidor.md](dados-do-servidor.md).
- **Referência:** o componente não estava autorado em ambiente nenhum; a comparação foi
  contra o React original renderizado ([build-original.mjs](../scripts/build-original.mjs)).
- **Testes:** fixtures em `/bin/*` servidas pelo `test/serve.mjs`; geometria a 1440 e
  375px; as 8 strings de `aria-label` em pt e en; cada falha do endpoint remove o bloco.
- **Use como modelo quando** o Sling Model chamar um service, segurar um segredo ou
  falar com uma API externa: `teacher`, `instructors`, `header`, `events`.

## `accordion`

Porte #3, aprovado em 13/11/2026. Origem `components/Accordion/`. Primeiro bloco
escrito direto no contrato xwalk.

- **Model:** bloco `accordion` (`title`, `alternativeTitleColor`, `id`) com filtro para
  o item `accordion-item` (`title`, `body` richtext). O multifield `items` do diálogo
  virou componente filho.
- **Decisões:** `useState` do item aberto trocado por `<details name>` nativo (um aberto
  por vez, teclado e estado acessível sem JS); conteúdo sempre no DOM; os dois ícones no
  DOM e trocados por CSS em `[open]`; cor do texto em `var(--text-color)`; o `id` do
  diálogo vai para o bloco. O richtext perde o `style` inline, que o pipeline do EDS
  remove (desvio aceito).
- **Referência:** PROD, numa página com as duas variantes (com e sem título), achada
  varrendo o `model.json` das páginas do menu.
- **Testes:** medidas do título, do botão, do ícone e do conteúdo contra PROD; abrir o
  segundo fecha o primeiro; rolagem horizontal do conteúdo sem título no mobile;
  teclado.
- **Use como modelo quando** houver lista autorada com estado de abrir, fechar ou
  selecionar: `discipline-accordion`, `tabs`, `anchor-nav`, `generic-list`.

## `topics`

Porte #8. Fase 1 aprovada em 16/11/2026; Fase 2 (autoria) no mesmo dia, PR #4 do
`insper-eds`. Origem `components/Topics/`. É o caso completo do fluxo: `referencia.md`,
`spec.md`, `autoria.md` e `pr.md` em `.scratch/porte-topics/`.

- **Fase 1:** bloco sem campos próprios; item `topics-item` com `title | description`.
  Vazio, mostra as quatro etapas do processo seletivo (textos na tabela de
  placeholders, com fallback para os de PROD); com itens, mostra o programa do curso.
  Das 20 instâncias de PROD, nenhuma usava os outros campos do diálogo, então eles
  ficaram fora da Fase 1.
- **Fase 2:** os 11 campos do diálogo classificados em bloco (5) e item (6, os novos
  depois de `title | description`, para os itens já autorados continuarem lidos
  certo). Instâncias anteriores ao model do bloco não têm as linhas de campo:
  `splitFieldRows` (`scripts/block-fields.js`) as reconhece e elas renderizam como na
  Fase 1. A orientação padrão é `vertical`, o que PROD usa, e não a do diálogo.
  `xwalk/max-cells` liberado para `topics` (5) e `topics-item` (6) no `.eslintrc.js`.
- **Lição do dev:** o markup real do author é uma linha por campo do bloco e depois uma
  linha por item; o bloco foi corrigido depois de medir no author
  (`fix/topics-markup-author`). Ver [armadilhas.md](armadilhas.md), "Markup real do
  author".
- **Testes:** a maior suíte do porte. Uma fixture por combinação de campos em
  `test/eds-port.html`; geometria a 1920, 1440 e 375px. A descrição passa pela mesma
  allowlist do `sanitize-html` do original, reimplementada no bloco sem a biblioteca.
- **Use como modelo quando** o componente tiver conteúdo padrão quando vazio, um diálogo
  com muitos campos que PROD não exercita, ou quando chegar a Fase 2 de qualquer bloco.

## `breadcrumb` (em andamento)

Porte #4, na Fase 1, Requisitos. Entrevista de 16/11/2026 e `referencia.md` em
`.scratch/porte-breadcrumb/` no checkout local do `insper-eds` (ainda sem spec nem
push). Próximo passo: o dev roda `/to-spec`.

- **Decisões já tomadas:** a trilha é derivada no browser a partir do caminho da página,
  buscando o `<title>` de cada ancestral em paralelo (ADR do `insper-eds`); sem model e
  sem filtro; só a variante padrão; textos fixos nos primeiros tickets e um ticket final
  para os placeholders; itens recolhidos num `<button aria-expanded>` com balão;
  `<nav aria-label>` + `<ol>` e `aria-current="page"`; grade do portal no wrapper, como
  o `share`.
- **Use como modelo quando** os dados vierem da própria página ou das páginas vizinhas,
  sem autoria e sem servidor.

## Protótipos que não são modelo

`news` (só `newsList`) e `course-banner` têm protótipos de medição em
`new-portal/.docs-internos/eds-port-poc/blocks/`, escritos antes do contrato xwalk e
nunca renderizados no author. Servem como leitura do original (o caminho de CF e
GraphQL), não como código: o porte desses blocos recomeça na Fase 1.
