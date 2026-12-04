# Fase 0 — preparação única do repo de destino

Feita uma vez por repo, numa branch `chore/fluxo-porte`, com a aprovação do dev antes do
commit. Entrega o que as skills do Matt Pocock e o TDD precisam para funcionar no repo.
O `insper-eds` já passou por ela (16/11/2026) e é a referência de cada passo: na dúvida,
copiar de lá.

## 0. Base xwalk (só se o repo ainda não é xwalk)

Um repo nascido do `aem-boilerplate` de documentos (como o `novo-eds-demo`) não tem o
contrato da Universal Editor. Trazer do `aem-boilerplate-xwalk`, comparando com o
`insper-eds`:

- `models/` (`_component-definition.json`, `_component-models.json`,
  `_component-filters.json`, `_page.json`, `_section.json`, `_text.json`, `_title.json`,
  `_image.json`, `_button.json`) e os três agregados da raiz gerados por
  `npm run build:json`;
- `scripts/editor-support.js` e `scripts/editor-support-rte.js`, e a chamada a eles no
  `scripts.js`;
- `devDependencies`: `eslint-plugin-xwalk`, `eslint-plugin-json`, `merge-json-cli`,
  `npm-run-all`, `husky`; scripts `build:json*` e `prepare` do `package.json`; hook de
  pre-commit que roda `build:json`;
- um `_<bloco>.json` para cada bloco que já existe e vai continuar;
- a conexão do repo ao author (configuração do site; o `insper-eds` usa `fstab.yaml`) e o
  AEM Code Sync no GitHub. Mexer na configuração do site é com o dev.

Pronto quando um bloco inserido na UE de uma página de teste renderiza e o `npm run lint`
passa com as regras do `eslint-plugin-xwalk`.

## 1. Configuração das skills do Matt Pocock

Equivalente ao `/setup-matt-pocock-skills` com as escolhas do time: tracker em markdown
local, contexto único, sem `triage`. Se `docs/agents/issue-tracker.md` e
`docs/agents/domain.md` já existem (o `novo-eds-demo` tem), conferir a seção do porte e
seguir. Senão, copiar do `insper-eds` e acrescentar ao `CLAUDE.md` existente o bloco
`## Agent skills` (issue tracker e domain docs).

## 2. Convenções do porte no repo

Copiar [convencoes-porte.md](convencoes-porte.md) para `docs/porte-aem-eds.md` e
apontar para ele no bloco `## Agent skills` do `CLAUDE.md`:

```markdown
### Porte AEM → EDS

Convenções de bloco, contrato xwalk e testes: `docs/porte-aem-eds.md`.
```

A partir daí, a cópia do repo é a fonte de verdade, lida pelo `/implement` e pelo
`code-review`.

## 3. Utilitários dos blocos portados

Copiar do `insper-eds`, com os testes:

- `scripts/block-fields.js` (`fieldValues`, `fieldCells`, `itemRows`, `splitFieldRows`):
  lê **uma linha por campo**, o contrato medido no author;
- `scripts/placeholders.js` e `test/fixtures/<lang>/placeholders.json`;
- o apelido de nomes antigos de bloco em `scripts/scripts.js` (`LEGACY_BLOCK_NAMES`),
  se o repo já tiver conteúdo autorado com outro `template.name`.

A planilha de placeholders no author é escrita num ambiente compartilhado: criar com o
dev, ou deixar com ele um roteiro (skill `wizard`).

**Design system.** Se o repo ainda não tem `styles/tokens.css`, trazer do
`novo-eds-demo`: `styles/tokens.css` (com o `<link>` no `head.html`, antes do
`styles.css`), os `@font-face` do Inter e do Playfair no `fonts.css`, os `.woff2` em
`fonts/` e as regras de RTL do `.stylelintrc.json`. Regras de uso em
`docs/design-system/README.md` do `novo-eds-demo`.

## 4. Playwright

- `npm i -D @playwright/test` e `npx playwright install chromium`.
- `test/serve.mjs`: cópia de [../scripts/serve-root.mjs](../scripts/serve-root.mjs)
  servindo a raiz do repo. O `.hlxignore` já exclui `test/`.
- `playwright.config.js`: `testDir: 'test/e2e'`, `use.baseURL` no servidor local,
  `webServer: { command: 'node test/serve.mjs . 3920', port: 3920, reuseExistingServer: true }`,
  projeto único `chromium`, `colorScheme: 'light'`.
- `package.json`: script `"test": "playwright test"`. `.gitignore`: `test-results/`,
  `playwright-report/`.
- Se o eslint acusar `import/no-extraneous-dependencies` para `@playwright/test`, a
  correção é ele estar em `devDependencies`, não desligar a regra.

## 5. Blocos que chegam portados

Num repo novo, os blocos já aprovados (`share`, `instagram-timeline`, `accordion`,
`topics`) vêm do `insper-eds` com os testes deles (`test/e2e/<bloco>.spec.js`) e o
markup real do author em `test/eds-port.html`. Todos começam **green**. Um teste que
nasce red aqui é um achado: mostrar ao dev antes de mexer no bloco.

## 6. CI

Em `.github/workflows/main.yaml`, depois do `npm run lint`:

```yaml
    - run: npx playwright install --with-deps chromium
    - run: npm test
```

## Pronto quando

`npm run lint` e `npm test` passam localmente e no CI, e o diff foi mostrado ao dev.
Commit, push e link do PR seguem a Entrega do [SKILL.md](../SKILL.md).
