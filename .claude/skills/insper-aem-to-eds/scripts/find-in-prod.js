/*
 * Acha páginas de PROD que usam um componente, varrendo o model.json das páginas linkadas.
 *
 * Rodar com a ferramenta javascript_tool do Chrome, numa página qualquer de
 * https://www.insper.edu.br (o fetch precisa ser same-origin). Trocar RESOURCE_TYPE.
 * Só leitura; no máximo 4 requisições simultâneas, para não pesar no site.
 *
 * Devolve as páginas com a contagem de instâncias. Depois, para a página escolhida,
 * extrair as props com o segundo bloco abaixo.
 */

/* 1. Varredura (cole até a linha do resultado) */
const RESOURCE_TYPE = 'insper-portal/components/accordion';
const LIMIT = 80;

const links = [...new Set([...document.querySelectorAll('a[href]')]
  .map((a) => {
    try {
      const u = new URL(a.href);
      return u.origin === location.origin && /^\/(pt|en)\//.test(u.pathname)
        ? u.pathname.replace(/\/$/, '') : null;
    } catch (e) { return null; }
  })
  .filter(Boolean))].slice(0, LIMIT);

const hits = [];
let i = 0;
const needle = `"${RESOURCE_TYPE}"`;
async function worker() {
  while (i < links.length) {
    const p = links[i++];
    try {
      const t = await (await fetch(`${p}.model.json`)).text();
      const n = t.split(needle).length - 1;
      if (n) hits.push(`${p} (${n})`);
    } catch (e) { /* ignora */ }
  }
}
await Promise.all([worker(), worker(), worker(), worker()]);
({ scanned: links.length, hits });

/* 2. Props de cada instância numa página (rodar à parte, trocando PAGE)
const PAGE = '/pt/cursos/pos-graduacao/mbm';
const m = await (await fetch(`${PAGE}.model.json`)).json();
const found = [];
(function walk(o) {
  if (o && typeof o === 'object') {
    if (o[':type'] === RESOURCE_TYPE) found.push(o);
    Object.values(o).forEach(walk);
  }
}(m));
// Resumir antes de copiar: tamanhos, tags e se há e-mail/telefone (dado pessoal não vira fixture).
found.map((c) => Object.fromEntries(Object.entries(c).filter(([k]) => !k.startsWith(':'))));
*/
