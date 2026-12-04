/*
 * Vitrine dos tokens do design system. Lê /styles/tokens.css e desenha cada custom
 * property do primeiro bloco :root, para a página nunca divergir dos tokens.
 */
const TOKENS_URL = '/styles/tokens.css';
const SAMPLE = 'Educação que transforma';

/**
 * Cria um elemento com classe, texto e estilo inline opcionais.
 * @param {string} tag nome da tag
 * @param {object} [opts] className, text, style (objeto de propriedades CSS)
 * @param {Element[]} [children] filhos
 * @returns {Element}
 */
function el(tag, { className, text, style } = {}, children = []) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  if (style) Object.entries(style).forEach(([prop, value]) => node.style.setProperty(prop, value));
  children.forEach((child) => node.append(child));
  return node;
}

/**
 * Custom properties declaradas no primeiro bloco :root do arquivo de tokens.
 * @param {string} css conteúdo do tokens.css
 * @returns {{name: string, value: string}[]}
 */
function parseTokens(css) {
  const start = css.indexOf(':root {');
  const body = css.slice(start, css.indexOf('\n}', start)).replace(/\/\*[\s\S]*?\*\//g, '');
  return [...body.matchAll(/(--[\w-]+):\s*([^;]+);/g)]
    .map(([, name, value]) => ({ name, value: value.replace(/\s+/g, ' ').trim() }));
}

const probe = el('div', {
  style: {
    position: 'absolute', visibility: 'hidden', padding: '0', border: '0',
  },
});

/** Valor computado de um token aplicado a uma propriedade CSS da sonda. */
function computed(name, prop) {
  probe.style.setProperty(prop, `var(${name})`);
  const value = getComputedStyle(probe).getPropertyValue(prop);
  probe.style.removeProperty(prop);
  return value;
}

/** Valor do token depois de resolver as referências var(). */
function resolved(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function toRgb(color) {
  const parts = color.match(/[\d.]+/g)?.map(Number) ?? [];
  return {
    r: parts[0], g: parts[1], b: parts[2], a: parts.length > 3 ? parts[3] : 1,
  };
}

function toHex({ r, g, b }) {
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

function luminance({ r, g, b }) {
  const [lr, lg, lb] = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
}

function contrast(rgb, against) {
  const [hi, lo] = [luminance(rgb), luminance(against)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function grade(ratio) {
  if (ratio >= 4.5) return 'AA';
  if (ratio >= 3) return 'AA grande';
  return 'falha';
}

function swatch({ name, value }) {
  const rgb = toRgb(computed(name, 'background-color'));
  const caption = el('figcaption', {}, [el('strong', { text: name }), el('span', { text: value })]);
  if (rgb.a === 1) {
    caption.append(el('br'), el('span', { text: toHex(rgb) }));
    [['branco', { r: 255, g: 255, b: 255 }], ['preto', { r: 0, g: 0, b: 0 }]].forEach(([label, ref]) => {
      const ratio = contrast(rgb, ref);
      const line = el('span', {
        className: ratio < 4.5 ? 'ds-fail' : '',
        text: `texto ${label}: ${ratio.toFixed(2)} ${grade(ratio)}`,
      });
      caption.append(el('br'), line);
    });
  }
  return el('figure', { className: 'ds-swatch' }, [
    el('div', { className: 'ds-swatch-color', style: { background: `var(${name})` } }),
    caption,
  ]);
}

function specimen({ name, value }, style, sample = SAMPLE) {
  const text = el('p', { text: sample, style });
  const meta = el('span', { className: 'ds-meta' });
  const row = el('div', { className: 'ds-specimen' }, [el('div', {}, [el('strong', { text: name }), meta]), text]);
  requestAnimationFrame(() => {
    const cs = getComputedStyle(text);
    meta.textContent = `${value} → ${cs.fontSize} / ${cs.lineHeight}`;
  });
  return row;
}

function typeSpecimen(token) {
  const style = { font: `var(${token.name})` };
  if (token.name.startsWith('--type-display')) style['letter-spacing'] = 'var(--type-display-tracking)';
  if (token.name === '--type-kicker') style['text-transform'] = 'uppercase';
  return specimen(token, style);
}

function sizeSpecimen(token) {
  return specimen(token, { 'font-family': 'var(--font-family-sans)', 'font-size': `var(${token.name})` }, 'Aa Bb Cc 123');
}

function bar({ name, value }) {
  const px = computed(name, 'inline-size');
  return el('div', { className: 'ds-bar' }, [
    el('div', {}, [el('strong', { text: name }), el('span', { className: 'ds-meta', text: `${value} · ${px}` })]),
    el('div', { className: 'ds-bar-fill', style: { 'inline-size': `var(${name})` } }),
  ]);
}

function box(prop) {
  return ({ name, value }) => el('figure', { className: 'ds-box' }, [
    el('div', { className: 'ds-box-shape', style: { [prop]: `var(${name})` } }),
    el('figcaption', { className: 'ds-meta' }, [el('strong', { text: name }), el('span', { text: value })]),
  ]);
}

function table(tokens, showPx = false) {
  const head = el('tr', {}, ['Token', 'Declarado', 'Resolvido', ...(showPx ? ['Agora'] : [])]
    .map((label) => el('th', { text: label })));
  const rows = tokens.map(({ name, value }) => el('tr', {}, [
    el('td', {}, [el('code', { text: name })]),
    el('td', { text: value }),
    el('td', { text: resolved(name) }),
    ...(showPx ? [el('td', { text: computed(name, 'inline-size') })] : []),
  ]));
  return el('table', {}, [el('thead', {}, [head]), el('tbody', {}, rows)]);
}

const isColorRef = (t) => /^(var|rgb)\(/.test(t.value);
const starts = (...prefixes) => (t) => prefixes.some((p) => t.name.startsWith(p));

const GROUPS = {
  'color-primitive': { match: (t) => t.name.startsWith('--color-') && !isColorRef(t), render: swatch },
  'color-semantic': { match: (t) => t.name.startsWith('--color-') && isColorRef(t), render: swatch },
  type: { match: (t) => t.name.startsWith('--type-') && t.name !== '--type-display-tracking', render: typeSpecimen },
  'font-size': { match: starts('--font-size-'), render: sizeSpecimen },
  'font-other': {
    match: starts('--font-family-', '--font-weight-', '--line-height-', '--letter-spacing-', '--type-display-tracking'),
    table: true,
  },
  space: { match: starts('--space-'), render: bar },
  grid: { match: starts('--grid-'), table: true, px: true },
  radius: { match: starts('--radius-'), render: box('border-radius') },
  shadow: { match: starts('--shadow-'), render: box('box-shadow') },
  border: { match: starts('--border-width-', '--focus-ring-'), table: true },
  z: { match: starts('--z-'), table: true },
  motion: { match: starts('--duration-', '--easing-', '--dir-sign'), table: true },
};

function renderGroup(key, tokens) {
  const target = document.querySelector(`[data-group="${key}"]`);
  const {
    match, render, table: asTable, px,
  } = GROUPS[key];
  const mine = tokens.filter(match);
  target.replaceChildren(...(asTable ? [table(mine, px)] : mine.map(render)));
}

function setupDirToggle() {
  const button = document.querySelector('.ds-dir-toggle');
  button.addEventListener('click', () => {
    const rtl = document.documentElement.dir !== 'rtl';
    document.documentElement.dir = rtl ? 'rtl' : 'ltr';
    button.setAttribute('aria-pressed', String(rtl));
    button.textContent = rtl ? 'Ver em LTR' : 'Ver em RTL';
  });
}

async function init() {
  document.body.append(probe);
  setupDirToggle();
  const tokens = parseTokens(await (await fetch(TOKENS_URL)).text());
  Object.keys(GROUPS).forEach((key) => renderGroup(key, tokens));
  // depois do layout, com as media queries já reavaliadas
  new ResizeObserver(() => renderGroup('grid', tokens)).observe(document.documentElement);
}

init();
