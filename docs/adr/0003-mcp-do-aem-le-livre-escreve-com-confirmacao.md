---
status: accepted
---

# MCP do AEM: leitura livre, escrita com confirmação, exclusão bloqueada

O MCP oficial do AEM (`https://mcp.adobeaemcloud.com/adobe/mcp/aem`, OAuth com Adobe ID)
é a forma de o agente ler páginas, Content Fragments e modelos do author durante a
análise. A escrita no author é ambiente compartilhado: o servidor só aplica as permissões
AEM do usuário, sem um modo de leitura imposto pelo cliente. Por isso o
`.claude/settings.json` do projeto deixa a leitura livre, pede confirmação a cada
`write-api` e nega `delete-api`. Páginas migradas entram no author por pacote de conteúdo
gerado pelo conversor versionado (`tools/page-port/`, skill `insper-aem-page-to-eds`),
instalado pelo dev no Package Manager.

## Considered Options

- **Endpoint `content-readonly`**: a Adobe o marcou como obsoleto em favor do endpoint
  unificado, e a base de conhecimento da Adobe registra que ele expunha ferramentas de
  escrita de variações e versões de fragmentos.
- **Criar páginas pelo MCP**: cada página seria uma sequência de chamadas sem diff, sem
  revisão em PR e sem reinstalação idempotente. O pacote é revisável, reprodutível e
  reversível.

## Consequences

- Correções pontuais de conteúdo pelo agente são possíveis, uma confirmação por escrita.
- Exclusão de conteúdo é feita por uma pessoa, na interface do AEM.
- Ambientes com restrição de IP precisam da regra de tráfego da Adobe no `cdn.yaml`
  (`reqProperty: clientService`, `equals: "adobe/aemmcp"`, `action: bypass`).
