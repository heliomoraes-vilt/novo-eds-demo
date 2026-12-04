# Armadilhas da medição e da entrega

Cada item custou retrabalho ou quase vazou algo nos portes de `share`,
`instagram-timeline` e `accordion`.

## Referência

- **O harness do React original não tem a tipografia global do portal.** Ele mostra
  h2 de 24px, `<p>` com margem de 18px e padding de 6px no `<button>`, que em PROD o
  `_resets.style.ts` zera. Quando houver PROD, PROD é a referência para tudo que é
  herdado; o harness vale para o layout e o comportamento do próprio componente.
- **Achar o componente em PROD:** o `<path>.model.json` de cada página é público e
  lista os `insper-portal/components/*`. O `find-in-prod.js` varre as páginas do menu
  com 4 requisições simultâneas.
- **Escolher páginas sem dados pessoais** (evitar imprensa, contatos, docentes): o
  conteúdo medido vira fixture e vai para um repo. Títulos públicos de curso servem;
  o corpo pode ser texto de exemplo.
- **Scroll programático pode ser revertido** pela página de PROD. Usar `find` +
  `scroll_to` da ferramenta do Chrome. Via script: PROD tem `scroll-behavior: smooth`
  e conteúdo que cresce ao rolar, então usar `scrollTo({ top, behavior: 'instant' })`
  em laço, recalculando a posição do elemento, até ela parar de mudar.
- **O grid do portal não é o container do boilerplate.** PROD põe os componentes em
  1512px com recuo de 24/48/96px (`_grid.style.ts`); o boilerplate usa 1200px com
  24/32px. Medir a posição x da caixa do bloco, não só a geometria interna, ou o
  desvio de 60px a 1920px passa despercebido (`share`, 16/11/2026).
- **Prop que depende de plugin não registrado** (ex.: `followCursor` do Tippy) não
  tem efeito no original. Conferir com `grep` antes de portar um comportamento que
  nunca existiu.
- **Fonte diferente** (Inter no portal, Roboto no boilerplate EDS) muda a largura do
  texto. Comparar caixa e estilos computados; registrar a diferença em "Limites da
  referência".

## Browser

- **Browser embutido:** o pane mede cerca de 491px e reduz viewports maiores. Fixar
  com `resize_window` (1440×900, `mobile`) e `colorScheme: "light"`, porque o pane
  segue o tema do app e o site EDS pode abrir no escuro. Voltar a `preset: "desktop"` no
  fim. Para screenshot nítido, usar o Chrome na página local, com `save_to_disk`.
- **Chrome do dev:** é o browser do teste visual (`teste-visual.md`), mas é o browser
  real dele. PROD é só leitura. No author, editar conteúdo só com o pedido dele.
  Sobrescrever `navigator.clipboard.writeText` antes de clicar em "copiar".
  Redimensionar a janela só com o pedido dele. Fechar as abas abertas no fim.
- **O author de dev hiberna** (tela "Environment Hibernated", 15/11/2026). Reativar
  pelo Developer Console é decisão do dev: avisar e seguir com o preview local,
  deixando a verificação no dev registrada como pendente.
- **`data-block-status="loaded"` mente:** o `aem.js` marca `loaded` mesmo quando
  `<bloco>.js` dá 404. Conferir o status dos arquivos em
  `performance.getEntriesByType('resource')`.
- **Markup escrito à mão esconde erro de contrato:** o preview local passou com o
  formato errado ("uma linha, uma célula por campo") e com o nome de bloco certo à
  mão, enquanto o author gerava outro. Copiar o markup do author.
- Módulos ES precisam de HTTP: servir com `scripts/serve-root.mjs` (ou o
  `test/serve.mjs` do repo, depois da Fase 0).

## Entrega

- A `main` do repo de destino publica no `aem.live`: o trabalho vive em
  `feat/porte-<bloco>`, e o merge é do dev. Antes de qualquer coisa na `main`, rodar
  `git fetch`, porque o dev costuma mergear pelo GitHub e o `origin/main` pode já
  conter o bloco.
- Sem `gh` na máquina: fazer o push, conferir com `git ls-remote` e entregar o link
  `https://github.com/<owner>/<repo>/pull/new/<branch>` com o corpo pronto. Se o dev
  pedir o PR aberto, usar o compare do GitHub no Chrome dele (logado), sem digitar senha.
- **O preview da branch tem limite de 63 caracteres** em `<branch>--<repo>--<owner>`
  (um rótulo DNS; a `/` da branch vira `-`). Acima disso o `aem.page` da branch não
  resolve. `feat/porte-<bloco>` cabe; nomes longos gerados por ferramenta não.
- O pre-commit do husky roda `npm run build:json` quando há `_*.json` no stage, e
  adiciona os 3 JSON regenerados.

## Afirmações

Afirmar exatamente o que foi medido. "Compila" é diferente de "roda no AEM", e
"exposto por especificação" é diferente de "testado com leitor de tela". O que ficou
de fora vai escrito. Um bug só é declarado depois de medido. A regra de prazo do
early bird parecia dar um dia a mais; medida, ela honra o dia local inteiro, que é o
comportamento correto.

## Markup real do author (topics, 16/11/2026)

- **Bloco sem model, inserido vazio, não chega vazio:** vem com uma linha de uma célula
  vazia, sem instrumentação. O `topics` contou essa linha como item e mostrou um dot no
  lugar das etapas. Os testes passavam porque a fixture era `<div class="topics"></div>`,
  escrita à mão.
- **A instrumentação da célula muda de lugar antes do `decorate`:** o `wrapTextNodes` do
  `aem.js` embrulha texto solto num `<p>` e passa os `data-aue-*` para ele. Mover só da
  célula perde a edição no canvas. O `accordion` usa o mesmo padrão: conferir.
- Para ver o markup real sem gravar, buscar `/content/<site>/<pagina>.html` no
  author; para ver o de um bloco novo, só inserindo na UE (pedir ao dev e desfazer).

## Autoria na Fase 2 (topics, 16/11/2026)

- **O model de uma instância é o da inserção.** Dar model a um bloco que não tinha não
  muda as instâncias antigas: elas seguem sem as linhas de campo e sem os campos do bloco
  no painel. O código lê os dois formatos (`splitFieldRows`), e o dev é avisado de que
  precisa reinserir para configurar.
- **Os campos do item congelam na inserção, mas a primeira edição atualiza** (medido no
  author, 16/11/2026): cada nó de item guarda `modelFields`
  (`["title@text", "description@richtext"]`), e o author gera uma célula por entrada dessa
  lista, não do model atual. Os tópicos antigos do `topics` continuaram com 2 células
  depois do model ganhar 6 campos. O painel mostra os 6 (ele usa o `data-aue-model`), e
  **salvar qualquer campo pelo painel reescreve o `modelFields` com o model atual**: o
  índice "A" editado num tópico antigo chegou ao HTML na hora. Isso não tem volta, mas é
  inofensivo (as células novas vêm vazias). Ver no nó com `fetch('<caminho>.json')`.
- **O bloco sem model não ganha o model por edição:** sem `data-aue-model`, o painel não
  tem campo para salvar. Só reinserindo.
- **`npm run lint` barra models grandes** com `xwalk/max-cells` (máx. 4 células). Não é
  limite do AEM, é recomendação para autoria por documento. Ver `autoria.md`, Fase 2.
- **Markup medido de um bloco com model e itens** (topics, inserido na UE):
  - inserido vazio: uma linha por campo, cada uma com `<div></div>`, sem linha extra;
  - o `value` do model **não é gravado** no nó: o select aparece com o padrão no painel,
    mas a célula chega vazia até o autor mudar. O padrão tem de estar no código também;
  - célula de `text` com valor leva `data-aue-prop`; vazia, e as de `boolean` e
    `select`, não levam instrumentação;
  - `aem-content` chega como `<a href="/content/.../pagina.html">/content/.../pagina</a>`;
  - item novo: uma célula por campo do model atual, todas presentes mesmo vazias.
- **Com um só componente no filtro, o "+" da UE insere o filho direto**, sem abrir o
  seletor.
- **Item vazio em linha quase não tem área de clique** (só o dot): selecionar pelo dot
  ou pela árvore de conteúdo.
