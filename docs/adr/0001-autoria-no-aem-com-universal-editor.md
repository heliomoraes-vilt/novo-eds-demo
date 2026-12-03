---
status: accepted
---

# Autoria no AEM com Universal Editor (xwalk), não em documentos

O site de origem já vive no AEM as a Cloud Service: árvore de páginas, DAM, Content
Fragments, permissões e fluxos de publicação. O destino é Edge Delivery Services com
autoria no próprio AEM pela Universal Editor (projeto "xwalk", base
`adobe-rnd/aem-boilerplate-xwalk`): o author continua sendo a fonte de conteúdo e entrega
o HTML ao EDS por `franklin.delivery`. O time de conteúdo troca de editor, mas não de
sistema, e o DAM e os Content Fragments seguem onde estão.

## Considered Options

- **Document Authoring / Experience Workspace (da.live)**: o boilerplate atual deste repo
  nasceu assim. Exigiria levar páginas, imagens e fragmentos para fora do AEM e refazer
  permissões e publicação; as skills Adobe de importação (`page-import`, `figma-to-content`,
  `da-content`) miram esse destino e não servem para gravar no author.
- **Manter o SPA e só trocar a entrega**: não remove o custo do React Editor nem do
  `model.json`, que é o que motiva a migração.

## Consequences

- Cada bloco tem um contrato de autoria em `blocks/<bloco>/_<bloco>.json` (definição,
  model, filtro), agregado em `component-definition.json`, `component-models.json` e
  `component-filters.json` por `npm run build:json`. Os três arquivos da raiz nunca são
  editados à mão.
- O nome da classe do bloco vem do `template.name` do model, não do `id`
  (detalhe em `docs/porte-aem-eds.md` quando a Onda 0 o trouxer do insper-eds).
- O markup que o bloco recebe é o que o author gera: uma linha por campo, depois uma linha
  por item. Teste com o `outerHTML` real do author, não com markup escrito à mão.
- Conteúdo migrado chega ao author por pacote de conteúdo gerado por um conversor
  versionado (ver [ADR 0003](0003-mcp-do-aem-le-livre-escreve-com-confirmacao.md)).
