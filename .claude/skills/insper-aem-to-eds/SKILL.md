---
name: insper-aem-to-eds
description: Conduz o porte de um componente do portal Insper (AEM SPA, React + Sling Model) para um bloco EDS xwalk no repo de destino da migração, partindo do caso já portado mais parecido (share, instagram-timeline, accordion, topics), pelo fluxo das skills do Matt Pocock (grilling → /to-spec → /to-tickets → /implement com tdd → pr), com teste visual no Claude in Chrome contra PROD (visual → lógica e Content Fragments → autoria de imagens → placeholders de texto). Usar quando o dev pedir para portar, migrar ou levar um componente para EDS, seguir com o próximo bloco do inventário, retomar um porte em andamento, levar os campos do diálogo para um bloco aprovado, ou comparar um bloco do dev com o componente de PROD.
---

# insper-aem-to-eds

Conduz o porte de **um** componente, do `new-portal` para um bloco no **repo de
destino**: o repo EDS xwalk da sessão (o `insper-eds` hoje; o `novo-eds-demo` depois da
Onda 0). Esta skill faz o que é específico do porte (ler o original inteiro, achar o
**caso-modelo**, medir a **referência** em PROD, conhecer o contrato xwalk) e entrega o
resto às skills do plugin `mattpocock-skills`. Nos **portões** (`/to-spec`,
`/to-tickets`, `/implement`) ela para e indica o comando, porque essas skills só o dev
pode disparar. Os portões são também a aprovação do dev, bloco a bloco.

O **inventário** é o plano vivo: `docs/migracao/inventario-componentes.md` do
`novo-eds-demo`. Ele diz o próximo bloco, o tamanho do original e o status de cada um.

## Prioridade: visual → lógica e Content Fragments → imagens → placeholders

Combinado com o dev em 16/11/2026. Em toda decisão, teste e entrega, nesta ordem:

1. **Visual:** o bloco no dev fica igual ao componente em PROD
   (`https://www.insper.edu.br/pt/home`), medido no **Claude in Chrome**.
2. **Lógica do componente e vínculo com Content Fragments:** interações, estados,
   regras, dados e falhas iguais ao original, incluindo o que vem de CF (GraphQL ou
   resolvido no servidor).
3. **Autoria de imagens:** imagens que variam por página viram campo de imagem do
   bloco.
4. **Placeholders de textos simples:** labels, aria, tooltips e textos padrão vão
   para a tabela de placeholders do EDS. Até ela existir, ficam fixos no bloco.

**O bloco chega pronto, sem depender de autoria.** Inserido na página, ele já
renderiza com os ícones, os links e os textos de PROD. Antes de criar um campo,
conferir em PROD ([scripts/find-in-prod.js](scripts/find-in-prod.js)) se alguma
instância muda aquele valor; se nenhuma muda, ele não vira campo. Conteúdo já autorado
no dev tem de renderizar igual sem o dev reinserir ou reeditar nada: a correção vai no
código. Detalhes em [references/autoria.md](references/autoria.md).

O roteiro do teste no Chrome (ambientes, iframes da UE, o que medir em cada
prioridade) está em [references/teste-visual.md](references/teste-visual.md).

**O porte tem duas fases.** A **Fase 1 (visual)** são as etapas 1 a 5 abaixo: o bloco
chega pronto, sem autoria. A **Fase 2 (autoria)** vem quando o dev pede para levar os
campos do diálogo para o bloco já aprovado (ver "Fase 2: autoria", no fim). Montar
**páginas** com os blocos portados é da skill `insper-aem-page-to-eds`, que pede a
Fase 2 de um bloco quando uma página precisa de um campo que ele não tem.

**A skill evolui com o porte.** Cada desafio novo (um formato de markup que
surpreendeu, um padrão de autoria, uma armadilha do ambiente) é decidido com o dev e
registrado no mesmo dia: o padrão do bloco em
[references/casos-resolvidos.md](references/casos-resolvidos.md), a armadilha em
[references/armadilhas.md](references/armadilhas.md), a regra geral aqui.

## Antes de tudo: onde e em que fase

1. **Repo de destino.** A sessão está num repo EDS (`scripts/aem.js`, `blocks/`). As
   skills do plugin leem `docs/agents/` do repo da sessão: numa sessão aberta no
   `new-portal`, spec e tickets iriam para o repo errado; nesse caso, explicar e
   parar.
2. **Acessos.** O `new-portal` está acessível (pasta irmã ou adicionada à sessão), e o
   inventário também: na sessão do `novo-eds-demo` ele é local; em outro repo de
   destino, o `novo-eds-demo` precisa estar adicionado à sessão. Faltando um deles,
   pedir ao dev para adicionar a pasta.
3. **Fase 0 feita?** O repo de destino tem `models/` e `component-models.json` (é
   xwalk), `docs/agents/issue-tracker.md`, `docs/porte-aem-eds.md`,
   `scripts/block-fields.js` e `playwright.config.js`. Se faltar qualquer um, fazer a
   Fase 0 primeiro: [references/fase-0-preparacao.md](references/fase-0-preparacao.md).
4. **Bloco.** `$ARGUMENTS` (pasta React, resourceType ou nome do bloco). Sem
   argumento: um 🔵 do inventário vem antes (retomar); senão, o primeiro ⬜ na ordem
   das tabelas.
5. **Fase do bloco**, pelo estado de `.scratch/porte-<bloco>/` no repo de destino:

| Estado | Fase |
|---|---|
| não existe | 1. Requisitos |
| `referencia.md`, sem `spec.md` | 1. Requisitos (retomar a entrevista) |
| `spec.md`, sem `issues/` | 2. Design: portão `/to-tickets` |
| `issues/` com tickets abertos | 3. Implementação: portão `/implement` |
| todos os tickets resolvidos | 4. Entrega |
| bug relatado num bloco entregue | 5. Manutenção |
| dev pede autoria num bloco entregue | Fase 2: autoria (`autoria.md` na mesma pasta) |

Dizer ao dev a fase encontrada antes de agir. Ao começar a Fase 1 de um bloco ⬜,
marcá-lo 🔵 no inventário.

## 1. Requisitos

**a. Ler o original inteiro.** O `.tsx`, `.style.tsx` e `.types.ts`, e tudo o que
eles importam (MicroComponents, os `case` usados de `Icon.tsx`, utils, bibliotecas),
mais o diálogo (`_cq_dialog`) e o Sling Model. O comportamento costuma morar nas
dependências. O grafo do Graphify do `new-portal` acha esse caminho sem varrer pastas
(`graphify query`/`path`, ver `docs/migracao/tooling-ia.md` do `novo-eds-demo`).
Classificar a **origem dos dados**: só autoria; resolvida no servidor (ler
[references/dados-do-servidor.md](references/dados-do-servidor.md)); derivada da
página; ou já buscada no browser.

**b. Achar o caso-modelo.** Com a origem dos dados e a forma do componente, escolher em
[references/casos-resolvidos.md](references/casos-resolvidos.md) o caso mais parecido
(ou dois, se o componente combina padrões) e dizer ao dev qual e por quê. O caso dá o
ponto de partida do model, das decisões, dos testes e do corte de tickets; a tabela de
números de lá dá a estimativa contra as linhas do inventário.

**c. Medir a referência, visual primeiro.** Achar o componente em PROD
([scripts/find-in-prod.js](scripts/find-in-prod.js)) e medi-lo no Claude in Chrome. As
instâncias no author se leem pelo MCP do AEM (`read-api`, leitura livre). Se o
componente não estiver no ar, renderizar o React original
([scripts/build-original.mjs](scripts/build-original.mjs)). Medir, nesta ordem: estilos
computados e geometria (1440px e 375px); estados e interações; a11y. Gravar os números
em `.scratch/porte-<bloco>/referencia.md`
([modelo](references/referencia-template.md)): eles são a fonte de verdade das
asserções de teste. Bugs do portal achados no caminho vão para
`new-portal/.docs-internos/eds-port-poc/blocks/<bloco>/achados.md`, nunca para o repo
de destino. Antes de medir, ler [references/armadilhas.md](references/armadilhas.md).

**d. Entrevistar.** Chamar as skills `grilling` e `domain-modeling` com o que foi lido,
medido e herdado do caso-modelo; cada decisão herdada vira uma pergunta curta. A árvore
de decisões de um porte costuma ter estes galhos: a casa de cada valor (fixo no bloco,
campo de imagem, campo, item filho ou placeholder, conforme `autoria.md`, começando por
"alguma instância de PROD muda isto?"), o contrato xwalk (um campo por linha,
`template.name` igual à pasta do bloco), a origem dos dados, os desvios aceitos em
relação ao original, o comportamento nativo no lugar de estado JS, e as **seams** de
teste. A seam padrão é o bloco renderizado no preview, via Playwright; regras puras
usam `node:test`. Termos novos vão para o `GLOSSARY.md`, e decisões que valem para
outros blocos viram ADR em `docs/adr/`, os dois no repo de destino.

Pronto quando a frontier da entrevista estiver vazia e o dev confirmar o
entendimento. Se a entrevista mostrar neblina para mais de uma sessão (blocos marcados
"sem contrato de dados" no inventário), indicar `/wayfinder` com o destino "spec do
porte de <bloco>".

**Portão:** pedir ao dev para rodar `/to-spec`. Ele gera
`.scratch/porte-<bloco>/spec.md` a partir da conversa.

## 2. Design

**Portão:** `/to-tickets .scratch/porte-<bloco>/spec.md`. Sugerir ao dev o corte em
**tracer bullets**, cada um verificável sozinho no preview, a partir do corte do
caso-modelo. Por exemplo: (01) contrato + render mínimo com fixture; (02) estados e
interações; (03) dados e falhas do endpoint; (04) tema escuro e mobile. O dev aprova o
corte no próprio `/to-tickets`.

## 3. Implementação e testes

**Portão:** `/implement .scratch/porte-<bloco>/issues/<NN>-*.md`, um ticket por vez,
na branch `feat/porte-<bloco>` criada a partir da `main` atualizada. O `/implement`
chama `tdd` (red → green nas seams combinadas) e `code-review`, e commita. As
convenções que ele e o code-review leem estão em `docs/porte-aem-eds.md` do repo de
destino.

O ticket está resolvido quando:
- `npx playwright test` e `npm run lint` passam;
- as asserções batem com os números de `referencia.md`;
- o checklist manual do ticket (leitor de tela, Universal Editor) está marcado ou
  declarado como não feito.

## 4. Entrega

1. Screenshots da referência e do bloco, nos mesmos estados, em
   `new-portal/.docs-internos/eds-port-poc/screenshots/<bloco>-*.png`. Mostrar ao dev
   com `SendUserFile`.
2. Corpo do PR com a skill `pr`. A Evidência traz o antes (referência) e o depois
   (EDS), e a tabela de medidas.
3. Com o ok do dev: `git push -u origin feat/porte-<bloco>`, conferir com
   `git ls-remote` e abrir o PR (sem `gh`, entregar o link
   `https://github.com/<owner>/<repo>/pull/new/feat/porte-<bloco>` com o corpo pronto;
   ver `armadilhas.md`). O CI roda lint e Playwright. O merge é do dev: a `main`
   publica no `aem.live`.
4. **Depois do merge, verificar no dev pelo Chrome**, com o roteiro de
   `teste-visual.md`: arquivos do bloco com status 200, visual igual ao PROD,
   lógica e dados, e então autoria na UE. É o único lugar onde o markup real do
   author encontra o código; erros como o `template.name` errado só aparecem aqui.
5. **Fechar no inventário**, só depois do passo 4: marcar ✅, atualizar a tabela
   Progresso e acrescentar uma linha no Registro de aprovações (data e decisões, sem
   achados). Acrescentar o bloco a `casos-resolvidos.md` quando ele trouxe um padrão
   novo. Os dois arquivos ficam no `novo-eds-demo`: se o repo de destino é outro, é um
   commit à parte lá, com o ok do dev.

## 5. Manutenção

Bug num bloco entregue: chamar `diagnosing-bugs` até ter um teste **red** que
reproduza o bug. Depois disso, o ciclo recomeça na Fase 1 com uma spec curta em
`.scratch/porte-<bloco>-bug-<slug>/`. Bug no portal original vai para os achados
internos, não para o bloco.

## Fase 2: autoria

Quando o visual do bloco já foi aprovado no dev e o dev pede a autoria ("adicione as
autorações do <bloco>"). Caso-modelo: `topics`, em
[references/casos-resolvidos.md](references/casos-resolvidos.md).

1. **Branch** `feat/<bloco>-autoria`, numa worktree a partir do `origin/main`
   atualizado (o bloco da Fase 1 já está lá).
2. **Ler o diálogo inteiro** (`_cq_dialog/.content.xml`), o Sling Model e as props do
   React, e montar a tabela campo → prop → efeito. A `referencia.md` da Fase 1 costuma
   já ter essa tabela e os "Valores do código que PROD não exercita".
3. **Classificar cada campo: bloco ou item.** Campo dentro de um `multifield`
   `composite` (`name="./<lista>"`) é do **item**; o resto é do **bloco**. `heading`,
   `well` e `container` são só layout. Tipos, padrões, ordem e casos especiais em
   [references/autoria.md](references/autoria.md), seção "Fase 2".
4. **Mostrar a tabela ao dev antes de implementar**, a não ser que o pedido já seja
   "analise e adicione". Gravar em `.scratch/porte-<bloco>/autoria.md`: tabela e
   decisões. Ela faz o papel da spec; não há portão `/to-spec` nesta fase.
5. **Implementar com `tdd`**, sem mudar o que a Fase 1 renderiza: sem nada preenchido,
   o bloco fica igual, e as instâncias já autoradas também. Uma fixture por combinação
   de campos em `test/eds-port.html`, no contrato do model (linhas de campo e depois
   uma linha por item); cada campo com uma asserção do efeito. `npm run lint` e
   `npx playwright test` passam.
6. **Entrega** como na Fase 1 (PR, merge do dev, inventário). Depois do merge, na UE:
   o painel mostra os campos; um bloco **inserido de novo** renderiza pronto; editar
   cada campo muda a página; as instâncias antigas continuam iguais. Copiar o
   `outerHTML` real de um bloco com campos e itens para `test/eds-port.html`.
