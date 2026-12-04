/*
 * Empacota o componente React ORIGINAL do portal para comparar lado a lado com o bloco EDS,
 * quando não há página em PROD para servir de referência.
 *
 * Mesma receita de tests/playwright-js/harness/build.js: esbuild do próprio frontend, NODE_PATH
 * apontando para o node_modules de lá, react-shim injetado para os .js da época do CRA.
 *
 *   node build-original.mjs <entrada.original.tsx> [--portal <raiz do new-portal>]
 *
 * <entrada>: um .tsx que importa o componente e chama ReactDOM.render no #root com as mesmas
 * props/fixture que o bloco recebe. Convenção: new-portal/.docs-internos/eds-port-poc/harness/
 * original/<bloco>.original.tsx, importando a fixture de ../fixtures/<bloco>.json.
 *
 * Saída: <pasta da entrada>/.build/<bloco>/{bundle.js,index.html}. O index.html usa
 * /styles/styles.css e a classe .portal-grid, então servir a pasta eds-port-poc
 * (node serve-root.mjs <eds-port-poc> 3910) e abrir /harness/original/.build/<bloco>/.
 *
 * Limite conhecido: não carrega a tipografia global nem os resets do portal (h2, p, button).
 * Serve para layout e comportamento do componente, não para estilos herdados.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const entry = args.find((a) => !a.startsWith('--'));
const portalFlag = args.indexOf('--portal');

if (!entry) {
  console.error('uso: node build-original.mjs <entrada.original.tsx> [--portal <new-portal>]');
  process.exit(1);
}

const entryPath = path.resolve(entry);

// Sobe a partir da entrada até achar modules/frontend, se --portal não foi passado.
const findPortal = (start) => {
  let dir = start;
  while (dir !== path.dirname(dir)) {
    if (fs.existsSync(path.join(dir, 'modules', 'frontend', 'package.json'))) return dir;
    dir = path.dirname(dir);
  }
  return null;
};

const PORTAL = portalFlag >= 0 ? path.resolve(args[portalFlag + 1]) : findPortal(path.dirname(entryPath));
if (!PORTAL) {
  console.error('não achei o new-portal (modules/frontend); passe --portal <caminho>');
  process.exit(1);
}

const FRONTEND = path.join(PORTAL, 'modules', 'frontend');
const ESBUILD = path.join(FRONTEND, 'node_modules', 'esbuild', 'bin', 'esbuild');
const SHIM = path.join(PORTAL, 'tests', 'playwright-js', 'harness', 'react-shim.js');
if (!fs.existsSync(ESBUILD)) {
  console.error(`esbuild não encontrado em ${ESBUILD}: rodar npm install em modules/frontend`);
  process.exit(1);
}

const name = path.basename(entryPath).replace(/\.original\.tsx$|\.tsx$/, '');
const outDir = path.join(path.dirname(entryPath), '.build', name);
fs.mkdirSync(outDir, { recursive: true });

execFileSync(process.execPath, [
  ESBUILD,
  entryPath,
  '--bundle',
  `--outfile=${path.join(outDir, 'bundle.js')}`,
  ...(fs.existsSync(SHIM) ? [`--inject:${SHIM}`] : []),
  '--loader:.js=jsx',
  '--loader:.svg=dataurl',
  '--loader:.woff=dataurl',
  '--loader:.woff2=dataurl',
  '--loader:.png=dataurl',
  '--loader:.jpg=dataurl',
  '--define:process.env.NODE_ENV="development"',
  '--define:process.env.PUBLIC_URL=""',
  '--format=iife',
], {
  cwd: FRONTEND,
  env: { ...process.env, NODE_PATH: path.join(FRONTEND, 'node_modules') },
  stdio: 'inherit',
});

fs.writeFileSync(path.join(outDir, 'index.html'), `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Original React — ${name}</title>
  <link rel="stylesheet" href="/styles/styles.css">
  <style>
    body { margin: 0; font-family: var(--font-inter, Inter, sans-serif); background: #fff; }
    .harness-label { font: 12px/1.4 monospace; color: #888; margin: 24px 0 8px; }
  </style>
</head>
<body>
  <div class="portal-grid">
    <p class="harness-label">ORIGINAL React — ${name}</p>
    <div id="root"></div>
  </div>
  <script src="bundle.js"></script>
</body>
</html>
`);
console.log(`ok: ${outDir}`);
