# Tooling de IA da migração

O que cada dev precisa ter para trabalhar na [migração](arquitetura.md), como instalar e
quando usar cada peça. Versões conferidas em 03/12/2026.

## O que existe e onde está configurado

| Peça | Para quê | Escopo | Onde |
| --- | --- | --- | --- |
| `mattpocock-skills@claude-plugins-official` (1.3.1) | Fluxo grilling → spec → tickets → implement → PR | projeto | `.claude/settings.json` (`enabledPlugins`) e `docs/agents/` |
| `aem-edge-delivery-services@adobe-skills` (1.3.8) | Práticas EDS e models da Universal Editor | projeto | `.claude/settings.json` (`enabledPlugins`, `extraKnownMarketplaces`) |
| `figma@claude-plugins-official` | MCP do Figma e skills `figma-*` | projeto | `.claude/settings.json` (`enabledPlugins`) |
| MCP do AEM | Ler (e, com confirmação, escrever) no author | projeto | `.mcp.json` e `permissions` em `.claude/settings.json` |
| Graphify CLI (`graphifyy` no PyPI, 0.9.125) | Grafo de conhecimento do código | máquina | `uv tool`, em `~/.local/bin/graphify` |
| Graphify skill e hooks | `/graphify` e lembrete de consultar o grafo antes de buscar | projeto | `.claude/skills/graphify/`, hooks em `.claude/settings.json`, seção no `CLAUDE.md` e `.claude/CLAUDE.md` |
| Skill `insper-aem-to-eds` | Porte de um componente para um bloco | projeto | `.claude/skills/insper-aem-to-eds/` |
| Demais skills `insper-*` | Porte de páginas e gates do portal | máquina e `new-portal` | `~/.claude/skills/`, `new-portal/.claude/skills/` |

## Primeira vez numa máquina

1. Instalar o `uv` e o Graphify (precisa estar no `PATH`, porque os hooks do projeto chamam
   `graphify`):

   ```powershell
   winget install astral-sh.uv
   ```

   ```powershell
   uv tool install graphifyy
   ```

   ```powershell
   graphify --version
   ```

2. Abrir o Claude Code na pasta do repo e confiar nela. O projeto declara o marketplace
   `adobe/skills` e os três plugins; o Claude Code oferece instalá-los. Se não oferecer:

   ```powershell
   claude plugin marketplace add adobe/skills
   ```

   ```powershell
   claude plugin install aem-edge-delivery-services@adobe-skills
   ```

   ```powershell
   claude plugin install mattpocock-skills@claude-plugins-official
   ```

   ```powershell
   claude plugin install figma@claude-plugins-official
   ```

3. Aprovar o servidor `aem` do `.mcp.json` quando o Claude Code perguntar, digitar `/mcp`
   na sessão e autenticar o `aem` com o Adobe ID, escolhendo a organização IMS do
   Insper. Fazer o mesmo com o `figma`. Quem já tem o conector Figma ligado no claude.ai
   vê as ferramentas do Figma duas vezes: desligar um dos dois.
4. Skills Insper:
   - `insper-aem-to-eds` vem com este repo. Numa sessão aberta em outro repo de destino
     (o `insper-eds`), adicionar este repo à sessão: as skills de `.claude/skills/` de uma
     pasta adicionada também carregam, e o [inventário](inventario-componentes.md) fica
     acessível.
   - Quem tem uma cópia pessoal em `~/.claude/skills/insper-aem-to-eds` precisa tirá-la de
     lá: a skill pessoal tem precedência sobre a do projeto e esconderia a versionada.
   - As de gate do portal estão versionadas em `new-portal/.claude/skills/`.
     `insper-aem-page-to-eds` ainda só existe em `~/.claude/skills/` de quem a mantém
     (decisão 1 da [arquitetura](arquitetura.md#decisões-em-aberto)).
5. Conferir:

   ```powershell
   claude plugin list
   ```

   ```powershell
   claude mcp list
   ```

## Graphify

O grafo é feito por AST (tree-sitter), localmente, sem LLM e sem enviar código para fora.
O grafo **deste repo** é pequeno e regerado a qualquer momento; o que mais rende é o grafo
**da origem**, para responder "de que este componente depende" sem ler o portal arquivo a
arquivo.

- Este repo: `graphify update .` (cerca de 12 s). Sai em `graphify-out/`, fora do git e
  do `.hlxignore`. Os hooks lembram o agente de consultar o grafo antes de buscar.
- A origem, só o código em `modules/`, com o grafo na pasta interna e ignorada do portal
  (1.193 arquivos viraram 9.378 nós e 32.450 arestas em poucos minutos):

  ```powershell
  cd ..\new-portal; $env:GRAPHIFY_OUT = "$PWD\.docs-internos\graphify-out"; graphify update modules
  ```

- Consultas a partir deste repo:

  ```powershell
  graphify query "accordion props e sling model" --graph ..\new-portal\.docs-internos\graphify-out\graph.json --budget 4000
  ```

  Também úteis: `graphify path "Accordion()" "AccordionModel"`, `graphify affected "Icon()"`
  (o que quebra se aquilo mudar) e `graphify god-nodes` (os nós mais ligados da origem são
  `react`, `colors`, `Icon()`, `styled-components` e `CursoDTO`: cores e ícones entram na
  Onda 0).

Pacotes de conteúdo e backups do AEM ficam fora do Graphify: têm dado pessoal e não são
código. Quando o `/graphify` oferecer o passe semântico sobre documentos, aponte-o só para
`docs/`.

## MCP do AEM

Servidor oficial da Adobe, `https://mcp.adobeaemcloud.com/adobe/mcp/aem`, só para AEM as a
Cloud Service. As ferramentas aplicam as permissões AEM de quem autenticou.

| Ferramenta | Política no projeto |
| --- | --- |
| `list-aem-environments`, `lookup-api-spec`, `read-api` | livre |
| `write-api` | pede confirmação a cada chamada |
| `delete-api` | negada; exclusão é feita na interface do AEM |

Usos na migração: ler páginas e componentes do portal para o inventário; ler Content
Fragments e modelos de CF para decidir a casa de um dado; conferir no author a página
instalada pelo pacote. Páginas novas entram por pacote, não pelo MCP
([ADR 0003](../adr/0003-mcp-do-aem-le-livre-escreve-com-confirmacao.md)). Ambiente com
restrição de IP precisa da regra `allow-aemmcp` no `cdn.yaml`.

## Figma

PROD é a referência visual de cada porte; o Figma complementa quando há design para o que
PROD não mostra (estados, layouts novos, a grade do portal). `get_design_context` e
`get_screenshot` dão a referência de um frame; `get_variable_defs` dá os tokens que viram
variáveis em `styles/styles.css`. A skill `figma-to-content` da Adobe gera páginas de
Document Authoring e não serve para este repo.

## Skills do Matt Pocock

Configuradas para markdown local em `.scratch/` e contexto único (`GLOSSARY.md` e
`docs/adr/` na raiz): ver `docs/agents/`. O agente conduz `grilling` e `domain-modeling`;
os portões `/to-spec`, `/to-tickets` e `/implement` são disparados pelo dev, e cada um é
também a aprovação daquela etapa. `/wayfinder` abre um mapa quando a neblina passa de uma
sessão; `diagnosing-bugs` começa todo bug com um teste red.

## Skills da Adobe (EDS)

Servem a este repo: `ue-component-model`, `content-modeling`, `building-blocks`,
`testing-blocks`, `code-review`, `migrate-header`, `brand-setup`, `aem-cli`,
`block-collection-and-party` e `find-test-content`. As voltadas a Document Authoring
(`da-auth`, `da-content`, `aem-layout-view`, `figma-to-content`, e a saída de `page-import`)
não gravam no author.

## Skills Insper

| Skill | Uso na migração |
| --- | --- |
| `insper-aem-to-eds` | Porte de um bloco a partir do bloco já portado mais parecido, com medição em PROD pelo Claude in Chrome; lê e atualiza o [inventário](inventario-componentes.md) |
| `insper-aem-page-to-eds` | Porte das páginas de um template a partir do pacote de conteúdo |
| `insper-component-showcase` | Autorar no author local do portal os estados que PROD não exercita, para medir a referência |
| `insper-code-review`, `insper-dod-check`, `insper-generate-tests`, `insper-deploy-*`, `insper-doctor`, `insper-task-from-pdf`, `insper-spec-from-task`, `insper-internal-task` | No `new-portal` (Artemis, Maven, Cloud Manager), quando o porte gera mudança ou tarefa no portal |

## Quando algo não funciona

- **Hook acusa `graphify: command not found`**: rodar `uv tool update-shell` e reabrir o
  Claude Code.
- **`aem` ou `figma` em `needs_auth`**: `/mcp` na sessão e autenticar.
- **Plugin da Adobe não aparece**: `claude plugin marketplace update adobe-skills`.
