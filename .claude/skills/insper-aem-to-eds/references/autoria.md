# Autoria: fixo, campo, item ou placeholder

**Regra de partida (16/11/2026): o bloco chega pronto.** Inserido, ele renderiza
igual a PROD sem o autor preencher nada. Autoria é a 3ª e a 4ª prioridade (imagens,
depois placeholders de texto), depois do visual e da lógica com Content Fragments.

Antes de dar casa a um valor, conferir em PROD se alguma instância o muda
(`scripts/find-in-prod.js`, passo 2, em 3 ou mais páginas). Se nenhuma muda, o valor
é **fixo no bloco** e não vira campo, mesmo que o diálogo do AEM tenha um campo para
ele. O `share` foi o primeiro caso: em PROD nenhuma instância muda texto, tooltip ou
id, então o bloco ficou sem model.

Cada texto e cada valor do componente original cai em uma destas casas. A decisão
é tomada na entrevista (Fase 1), valor a valor, e registrada na spec.

| Casa | Quando | Exemplo |
|---|---|---|
| **Fixo no bloco** | nenhuma instância de PROD muda o valor | ícones e redes do `share`, URLs montadas pelo bloco |
| **Campo de imagem** | a imagem muda de uma página para outra (prioridade 3) | imagem de banner, de card |
| **Campo do bloco** | muda de uma instância para outra e é um valor único | título do accordion, endpoint (`source`) |
| **Item filho** | lista de N coisas com a mesma forma, que o autor adiciona, remove e reordena | itens do accordion, botões do hero, cards |
| **Placeholder** | texto igual em todas as instâncias do site, que só muda por idioma | "Copiar link", "Compartilhar no LinkedIn", "abre a publicação no Instagram em nova aba", texto padrão de tooltip |

O teste é: "o autor precisaria mudar este texto numa página específica?". Se não,
é placeholder, mesmo que no AEM fosse um campo do diálogo com valor padrão.
Placeholder tira ruído do painel da UE e mantém o texto consistente no site inteiro.

## Placeholders

- **Tabela no EDS:** uma planilha publicada pelo author, servida como JSON. Caminho e
  formato **a confirmar no author** quando a planilha existir (no `insper-eds`, em
  13/11/2026, ela ainda não existia). O formato usual do EDS é
  `{ "data": [ { "Key": "...", "Text": "..." } ] }`, com uma tabela por idioma
  (`/pt/placeholders.json`, `/en/placeholders.json`) ou uma coluna por idioma.
- **Leitura:** o `aem.js` não tem `fetchPlaceholders`. O `insper-eds` tem
  `scripts/placeholders.js` (a Fase 0 de um repo novo copia de lá), que busca a tabela uma vez por página (promessa
  compartilhada), escolhe o idioma por `document.documentElement.lang` (que o
  `scripts.js` já preenche a partir do `/pt/` ou `/en/` do caminho) e devolve um
  objeto chave → texto.
- **Chaves:** `<bloco>-<uso>` em kebab-case (`share-copy-link`,
  `instagram-timeline-new-tab`). O texto original do portal fica no bloco como
  **fallback**, então o bloco renderiza certo mesmo sem a tabela.
- **Testes:** a fixture da tabela vai em `test/fixtures/<lang>/placeholders.json`. Um caso
  testa o texto vindo da tabela, e outro testa o fallback com a tabela em 404.

## Itens filhos

- Model com `filter` no template e uma definição `…/block/item` (ver
  `convencoes-porte.md`).
- Cada item chega como **uma linha**, com **uma célula por campo** do item.

## Conteúdo já autorado no dev

O dev não reinsere nem reedita instâncias para um bloco funcionar. Quando uma mudança
no código deixaria conteúdo existente quebrado, a correção vai no código:

- **Nome antigo do bloco.** Cada instância guarda no nó o `name` do template de
  quando foi inserida, e é esse nome que vira a classe. Corrigir o `template.name`
  só vale para inserções novas. As antigas entram em `LEGACY_BLOCK_NAMES`, em
  `scripts/scripts.js` (`compartilhar: 'share'`), que troca a classe antes da
  decoração, no carregamento e no redesenho da UE.
- **Campo removido do model.** O bloco ignora as linhas que ainda vierem no
  conteúdo antigo (o `share` limpa o bloco e monta tudo do zero).
- Conferir o nó com `fetch('<caminho do bloco>.json')` no author: `name`, `model` e
  `modelFields` mostram com que contrato a instância foi gravada.

## Fase 2: levar o diálogo para o model

Na Fase 1, o bloco fica sem os campos que PROD não usa. Na Fase 2 o dev pede esses
campos de volta. Decidido no `topics` (16/11/2026):

- **Bloco ou item.** Campo dentro de `multifield` `composite` → model do item; fora →
  model do bloco. Um model de bloco novo entra no `template` da definição
  (`"model": "<bloco>"`, ao lado do `filter`).
- **Tipos:** `textfield` → `text` (`maxlength` vira `validation.maxLength`); `checkbox`
  → `boolean`; `select` e `radiogroup` → `select` com `options`; `pathfield` →
  `aem-content`; `richtext` → `richtext`; `numberfield` → `number`; `fileupload` /
  imagem → `reference`. `fieldLabel` vira `label`, e `fieldDescription` vira
  `description`.
- **Padrão:** o `value` do model repete o padrão do diálogo, **a não ser que o bloco
  pronto da Fase 1 use outro**. No `topics`, o diálogo diz `horizontal`, mas com tópicos
  autorados PROD só usa `vertical`: o padrão ficou `vertical`. O author **não grava** o
  `value` no nó (medido): a célula chega vazia até o autor mudar o campo, então o padrão
  tem de estar no código também.
- **Show-hide do diálogo** (`cq-dialog-radio-showhide`): a UE não tem um recurso medido
  para isso. A regra vai na `description` do campo, e o bloco ignora o valor quando ele
  não se aplica.
- **Ordem das células do item:** as células são posicionais, e cada item gera as células
  do `modelFields` gravado na inserção dele, não do model atual. Os campos que o item já
  tinha ficam na frente e os novos entram depois: um item antigo chega com menos células,
  e o bloco trata a célula que falta como vazia. A primeira edição do item pelo painel
  reescreve o `modelFields` com o model atual, e os campos novos passam a chegar.
- **Instâncias anteriores ao model do bloco** chegam sem as linhas de campo: o nó guarda
  o model da inserção. Ler com `splitFieldRows` (`scripts/block-fields.js`), que só conta
  como campo as linhas iniciais de uma célula (serve quando o item tem 2 campos ou mais).
  Elas renderizam igual; para ver os campos do bloco no painel, o autor reinsere o bloco.
  Avisar o dev disso na entrega.
- **Conteúdo fixo da Fase 1** (as etapas do `topics` vazio) continua quando não há itens.
  Os campos visuais (título, estilo) valem para ele; os que só fazem sentido com itens
  autorados (índice, orientação) não, e a `description` diz isso.
- **`xwalk/max-cells`:** a regra do boilerplate recomenda até 4 células por model.
  Diálogos maiores ganham limite por model no `.eslintrc.js`
  (`'xwalk/max-cells': ['error', { '*': 4, topics: 5, 'topics-item': 6 }]`), com uma célula
  por campo, que é o contrato medido. Agrupar campos (`classes_*`, `grupo_campo`) só
  depois de medir no author o markup que isso gera.
- **Valores que PROD não exercita** (estados, estilo alternativo) saem do `.style.tsx` e
  vão para a `referencia.md`; as asserções usam esses números.

## Ordem de prioridade

1. Visual. 2. Lógica do componente e vínculo com Content Fragments. 3. Autoria de
imagens. 4. Placeholders de textos simples.

Um bloco pode ser entregue com o texto fixo no lugar do placeholder, ou com uma
imagem fixa no lugar do campo, desde que o visual e a lógica estejam iguais à
referência. Isso fica registrado na spec como dívida de autoria, com ticket próprio.
