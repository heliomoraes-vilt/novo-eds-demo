# Design system do portal

Tokens CSS do portal Insper para os blocos EDS: cores, fontes, espaçamentos, raios,
sombras, camadas, movimento e direção. Os valores vêm do código do `new-portal`
(`modules/frontend/src`), medidos em 03/12/2026 nos 186 arquivos de estilo dos
componentes.

| Arquivo | O quê |
| --- | --- |
| `styles/tokens.css` | Os tokens. Carregado no `head.html`, antes do `styles.css` |
| `styles/fonts.css` e `fonts/` | Inter (400, 600, 700) e Playfair Display (700), licença OFL |
| `docs/design-system/index.html` | Vitrine: lê o `tokens.css` e desenha cada token, com botão LTR/RTL |
| `.stylelintrc.json` | Aviso de propriedade física (ver [Direção](#direção-ltr-e-rtl)) |

Vitrine local:

```powershell
node .claude/skills/insper-aem-to-eds/scripts/serve-root.mjs . 3920
```

e abrir `http://localhost:3920/docs/design-system/index.html`. No preview de uma branch:
`https://<branch>--novo-eds-demo--heliomoraes-vilt.aem.page/docs/design-system/index.html`.

## Como usar num bloco

```css
.accordion summary {
  padding-block: var(--space-12);
  border-block-end: var(--border-width-thin) solid var(--color-border-subtle);
  color: var(--color-text-heading);
  font: var(--type-heading);
}

.accordion details[open] summary {
  color: var(--color-text-highlight);
}

.accordion .accordion-icon {
  color: var(--color-icon);
  transition: rotate var(--duration-fast) var(--easing-standard);
}
```

1. **Semântico primeiro.** `--color-text-muted`, `--type-body-md`, `--space-md`,
   `--grid-margin`. O primitivo (`--color-slate-500`, `--space-16`) só quando nenhum
   papel serve. Valor de PROD fora da escala vai em rem no próprio bloco, com o px num
   comentário: `margin-block-end: 1.0625rem; /* 17px em PROD */`.
2. **Medidas em rem.** Espaço, fonte, raio e largura. Assim acompanham o controle A-/A+
   do demo (`html { font-size: calc(16px * var(--fs)) }`) e o zoom de texto. Em px ficam
   só a borda fina (1–2px), a sombra e o anel de foco.
3. **O nome do primitivo é o px a 100%.** `--space-16` vale `1rem`, `--font-size-18` vale
   `1.125rem`. As medidas da `referencia.md` de um porte são em px de PROD, e o token
   certo sai do número sem conta.
4. **Texto pelo estilo inteiro.** `font: var(--type-body-lg)` aplica peso, tamanho,
   entrelinha e família de uma vez. Os estilos display pedem também
   `letter-spacing: var(--type-display-tracking)`; o chapéu pede
   `text-transform: uppercase`.
5. **Direção pelas propriedades lógicas.** Ver [Direção](#direção-ltr-e-rtl).
6. **Breakpoints mobile-first.** `@media (width >= 768px)`. Custom properties não
   funcionam dentro de `@media`; os valores estão no fim do `tokens.css` e em
   [Grade e breakpoints](#grade-e-breakpoints).
7. **Movimento pelos tokens de duração.** Eles vão a `0ms` com
   `prefers-reduced-motion: reduce`, então quem usa o token respeita a preferência de
   graça.

## Padrões do portal

### Cor

- O `_variables.styled.ts` declara 64 cores; 61 estão em uso, em 1.222 referências. Há
  ainda 144 hex escritos direto nos estilos (58 valores diferentes).
- Cinco valores têm mais de um nome: `#CCCCCC` (`gray7`, `silver`, `grayBorder2`),
  `#101E25` (`darkBlue2`, `blueFont`, `blue2`), `#28353B` (`darkBlue`, `outerSpace`),
  `#E5E5E5` (`grayBorder4`, `borderDefault`) e `#F2F2F2` (`gray4`, `whiteHover`). Cada um
  virou um token só.
- **Duas famílias de cinza:** a neutra (`--color-gray-*`, de `#F2F2F2` a `#161616`) e a
  azulada (`--color-slate-*` e `--color-navy-*`: `#AAB3B9`, `#6C7880`, `#101E25`). O
  `#6C7880` é o texto secundário e a cor dos ícones.
- **Vermelho da marca:** `#E50505` (marca, link, foco), `#C7321F` (destaque: item ativo,
  chapéu de título) e os hovers `#B50000` e `#B11E11`.
- **Paleta autorável:** o autor escolhe o fundo de botões e cards entre 13 cores, cada
  uma com um hover mais escuro (`hoverColor()` em `_hover.styled.ts`). A cor do texto
  sobre cada fundo vai pelo contraste:

| Fundo | Hover | Texto | Contraste |
| --- | --- | --- | --- |
| `--color-red-500` | `--color-red-700` | branco | 4,82 |
| `--color-red-600` | `--color-red-800` | branco | 5,38 |
| `--color-green-400` | `--color-green-600` | preto | 10,32 |
| `--color-yellow-400` | `--color-yellow-500` | preto | 13,89 |
| `--color-pink-400` | `--color-pink-500` | preto | 8,66 |
| `--color-violet-700` | `--color-violet-800` | branco | 9,18 |
| `--color-navy-700` | `--color-navy-800` | branco | 12,63 |
| `--color-navy-900` | `--color-navy-950` | branco | 17,01 |
| `--color-slate-700` | `--color-slate-800` | branco | 11,28 |
| `--color-slate-500` | `--color-slate-600` | branco | 4,53 |
| `--color-slate-300` | `--color-slate-400` | preto | 9,86 |
| `--color-gray-100` | `--color-gray-250` | preto | 18,76 |
| `--color-white` | `--color-gray-100` | preto | 21 |

`--color-text-muted` (`#6C7880`) passa no AA só sobre branco (4,53); sobre
`--color-surface` (`#F2F2F2`) fica em 4,05. Texto secundário sobre superfície cinza usa
`--color-gray-700`.

Mapa do portal para os tokens, das cores mais usadas para as menos usadas. "≈" é o token
mais próximo, um desvio a aceitar na spec do bloco; "local" fica no próprio bloco (cor de
estado ou de marca de terceiro).

| Portal (`colors.`) | Valor | Usos | Token |
| --- | --- | --- | --- |
| `white` | `#FFFFFF` | 236 | `--color-white` |
| `black` | `#000000` | 224 | `--color-black` |
| `red` | `#E50505` | 162 | `--color-red-500` |
| `gray2` | `#6C7880` | 74 | `--color-slate-500` |
| `black1` | `#1D1D1B` | 48 | `--color-gray-900` |
| `gray4` | `#F2F2F2` | 39 | `--color-gray-100` |
| `red2` | `#C7321F` | 38 | `--color-red-600` |
| `darkBlue2` | `#101E25` | 36 | `--color-navy-900` |
| `mineShaft2` | `#3F3F3F` | 31 | `--color-gray-700` |
| `gray3` | `#AAB3B9` | 27 | `--color-slate-300` |
| `yellow` | `#FFCC00` | 26 | `--color-yellow-400` |
| `gray7` | `#CCCCCC` | 25 | `--color-gray-350` |
| `gray1` | `#3A3A41` | 21 | `--color-slate-700` |
| `violet` | `#730D9F` | 21 | `--color-violet-700` |
| `silver` | `#CCCCCC` | 20 | `--color-gray-350` |
| `lightGray` | `#ABABAB` | 19 | `--color-gray-400` |
| `gray5` | `#EAEAEA` | 15 | `--color-gray-150` |
| `alto` | `#D9D9D9` | 15 | `--color-gray-300` |
| `green` | `#3ACC9F` | 11 | `--color-green-400` |
| `lightGray2` | `#333333` | 11 | `--color-gray-800` |
| `placeholderDarkGray` | `#5B5B5B` | 11 | `--color-gray-600` |
| `redHover` | `#B50000` | 11 | `--color-red-700` |
| `darkBlue` | `#28353B` | 10 | `--color-navy-700` |
| `grayDarkest` | `#161616` | 9 | `--color-gray-950` |
| `grayPure` | `#808080` | 8 | `--color-gray-500` |
| `pink` | `#F47DCD` | 7 | `--color-pink-400` |
| `placeholderGray` | `#4B5563` | 5 | ≈ `--color-slate-600` |
| `gray6` | `#EAECED` | 4 | `--color-slate-100` |
| `grayBorder2` | `#CCCCCC` | 4 | `--color-gray-350` |
| `codGray` | `#1A1A1A` | 4 | ≈ `--color-gray-900` |
| `blue2` | `#101E25` | 4 | `--color-navy-900` |
| `lime` | `#5AA731` | 3 | local |
| `lightestGray` | `#F4F4F4` | 3 | ≈ `--color-gray-100` |
| `textSecondary` | `#404040` | 3 | ≈ `--color-gray-700` |
| `greenWarn` | `#92D053` | 3 | local |
| `grayBorder3` | `#CDCDCD` | 2 | ≈ `--color-gray-350` |
| `blueFont` | `#101E25` | 2 | `--color-navy-900` |
| `harmonyGray` | `#C5C5C5` | 2 | ≈ `--color-gray-350` |
| `whatsappGreen` | `#29A71A` | 2 | local |
| `borderDefault` | `#E5E5E5` | 2 | `--color-gray-200` |
| `placeholderSilhouette` | `#B6B7BA` | 2 | ≈ `--color-slate-300` |
| `whiteHover` | `#F2F2F2` | 2 | `--color-gray-100` |
| `pinkHover` | `#EF5DB9` | 2 | `--color-pink-500` |
| `red3` | `#BF2828` | 1 | ≈ `--color-red-600` |
| `grayBorder4` | `#E5E5E5` | 1 | `--color-gray-200` |
| `doveGray` | `#666666` | 1 | local |
| `desertStorm` | `#F0F0ED` | 1 | ≈ `--color-gray-100` |
| `outerSpace` | `#28353B` | 1 | `--color-navy-700` |
| `wildSand` | `#F7F7F7` | 1 | ≈ `--color-gray-100` |
| `linkDefaultVisited` | `#5867EF` | 1 | local |
| `paleAcqua` | `#D4DCE9` | 1 | ≈ `--color-gray-250` |
| `greenHover` | `#37A37C` | 1 | `--color-green-600` |
| `yellowHover` | `#F8B300` | 1 | `--color-yellow-500` |
| `violetHover` | `#530781` | 1 | `--color-violet-800` |
| `redHover2` | `#B11E11` | 1 | `--color-red-800` |
| `darkBlueHover1` | `#172024` | 1 | `--color-navy-800` |
| `darkBlueHover2` | `#090E12` | 1 | `--color-navy-950` |
| `grayHover1` | `#242429` | 1 | `--color-slate-800` |
| `grayHover2` | `#4D585F` | 1 | `--color-slate-600` |
| `grayHover3` | `#8E98A0` | 1 | `--color-slate-400` |
| `grayHover4` | `#DEDEDE` | 1 | `--color-gray-250` |

Sem uso: `mineShaft`, `albescentWhite` e `grayBorder`. Um hex escrito direto no
componente segue a mesma tabela pelo valor.

### Tipografia

- **Famílias:** Inter em 36 componentes (corpo e interface); GT Ultra Fine em 22 (títulos
  display); Acumin Pro ExtraCondensed em 12 (chapéus, em maiúsculas); Playfair Display e
  DM Sans, um componente cada.
- **Display:** peso 700, entrelinha 1 e tracking de −0,02em em todos os tamanhos
  (56/48/40/36/32px → −1,12/−0,96/−0,8/−0,72/−0,64px).
- **Tamanhos:** os 16 passos de `--font-size-10` a `--font-size-56` cobrem 97,8% dos 465
  `font-size` do portal.
- **Pesos:** 400, 600 e 700 são os únicos carregados. Os 800, 500 e 300 que aparecem
  (12 vezes) saem sintetizados pelo navegador: use 700 ou 400.

| Estilo | Medida | Onde aparece no portal |
| --- | --- | --- |
| `--type-display-2xl` | GT Ultra Fine 700, 56/56 | títulos de banner |
| `--type-display-xl` … `-sm` | GT Ultra Fine 700, 48 a 32, entrelinha 1 | títulos de seção e de card |
| `--type-display-md` | GT Ultra Fine 700, 36/36 | `h1` e `.heading-1` |
| `--type-kicker` | Acumin ExtraCondensed 700, 16/16, maiúsculas | chapéu de banner, evento, notícia |
| `--type-heading` | Inter 700, 18/28 | `h2` e `.heading-2`, título do accordion |
| `--type-lead` | Inter 400, 20/30 | subtítulos |
| `--type-body-lg` | Inter 400, 18/29,25 | richtext (conteúdo do accordion) |
| `--type-body-md` | Inter 400, 16/24 | texto corrido |
| `--type-body-sm` | Inter 400, 14/22 | texto de apoio |
| `--type-label` | Inter 700, 14/17 | botões e links de ação |
| `--type-caption` | Inter 400, 12/22 | `h3` e subtítulo do `Heading` |

Medidos na vitrine: todos batem com o valor do portal.

### Espaçamento

- 961 valores de `margin`, `padding` e `gap`. Lideram 8px (139) e 24px (127).
- Duas grades convivem: a de 4px (8, 12, 16, 24, 48) e a de 5px (5, 10, 15, 25, 30).
- Os 20 passos de `--space-*` cobrem 87,1% dos usos; só a grade de 4px cobriria 75,5%.
  Os aliases `--space-2xs` a `--space-4xl` são a grade de 4px, a preferida em layout
  novo.
- Valores ímpares (7, 17, 19, 22px…) são ajuste fino de um componente: rem no bloco, com
  comentário.

### Grade e breakpoints

O `grid()` do portal: largura máxima de 1512px, margem lateral de 24/48/96px e gutter de
16/24/32px. Nos tokens:

```css
.bloco > div {
  max-inline-size: var(--grid-max-width);
  margin-inline: auto;
  padding-inline: var(--grid-margin);
}
```

Medido na vitrine: o conteúdo começa em x = 24 (375px), 48 (800px e 1100px) e 292,4
(1920px, com a barra de rolagem), igual ao `share` e ao `breadcrumb` em PROD.

O portal escreve desktop-first (`max-width`), e `devices.mobile` responde por 167 dos 347
usos. No EDS o estilo base é o mobile, e cada faixa acima entra com `min-width`:

| Portal (`devices.`) | Media query do portal | No bloco EDS |
| --- | --- | --- |
| `mobileSmall` | `max-width: 510px` | base; o resto em `(width >= 511px)` |
| `mobile` | `max-width: 767px` | base; o resto em `(width >= 768px)` |
| `tabletSmall` | `max-width: 1023px` | o resto em `(width >= 1024px)` |
| `tabletLarge` | `max-width: 1199px` | o resto em `(width >= 1200px)` |
| `tablets` | 768 a 1199px | `(768px <= width < 1200px)` |
| `desktop` | `min-width: 1200px` | `(width >= 1200px)` |
| `widescreen` | `min-width: 1513px` | `(width >= 1513px)` |

Os 30 `@media` com número solto (640, 1280, 1536px…) seguem caso a caso no porte de cada
bloco.

### Forma, camadas e movimento

- **Raios:** 5px (25 usos, botão `rounded`), círculo (`50%`), pílula (50, 100 e 9999px →
  `--radius-pill`), 10px (tooltip) e 25px.
- **Sombras:** cinco padrões, de `--shadow-sm` a `--shadow-halo`.
- **Camadas:** o portal usa 21 valores de z-index, de −1 a 99999. Os tokens dão nome às
  camadas que eles formam: conteúdo (`--z-base`), elevado (`--z-raised`), navegação fixa
  (`--z-sticky`), header (`--z-header`), consentimento de cookies (`--z-consent`) e
  modal (`--z-modal`).
- **Movimento:** 100, 200, 300 e 500ms, quase sempre com `ease`. O botão preenche o fundo
  da esquerda para a direita em 300ms.

## Direção: LTR e RTL

O portal usa 297 propriedades físicas (`left`, `margin-right`, `text-align: left`…) e 11
lógicas: nada nele espelha. Os blocos portados nascem com propriedades lógicas, que
viram o lado certo pelo `dir` da página.

| Física | Lógica |
| --- | --- |
| `margin-left` / `margin-right` | `margin-inline-start` / `margin-inline-end` |
| `padding-left` + `padding-right` | `padding-inline` |
| `margin-top` / `margin-bottom` | `margin-block-start` / `margin-block-end` |
| `border-left` | `border-inline-start` |
| `border-top-left-radius` | `border-start-start-radius` |
| `left` / `right` | `inset-inline-start` / `inset-inline-end` |
| `top` + `bottom` | `inset-block` |
| `width` / `height` | `inline-size` / `block-size` |
| `text-align: left` | `text-align: start` |
| `float: left` | `float: inline-start` |

- **O `dir` vem com o idioma.** O `scripts.js` define o `lang` do `<html>` pelo caminho
  (`/pt/`, `/en/`); os dois são ltr. Um idioma rtl (árabe, hebraico, persa) entra ali,
  com `document.documentElement.dir = 'rtl'`.
- **`transform` não espelha sozinho.** `--dir-sign` vale 1 em ltr e −1 em rtl:
  `translate: calc(var(--space-4) * var(--dir-sign)) 0`.
- **Ícone de direção espelha, ícone de objeto não.** Seta, chevron e "voltar" levam
  `transform: scaleX(var(--dir-sign))`. Busca, play, check e logotipos ficam como estão.
- **Código, URL, e-mail e telefone ficam em LTR** numa página rtl: `<bdi>`, `dir="ltr"`
  ou `unicode-bidi: isolate; direction: ltr`. Sem isso, `--space-16` aparece como
  `space-16--`.
- **O lint avisa.** O `.stylelintrc.json` marca como aviso (não erro) as propriedades e
  os valores físicos da tabela. Hoje são 31 avisos em 7 arquivos, todos do código do
  demo anterior ao design system.
- **Testar:** o botão "Ver em RTL" da vitrine; num bloco, `document.documentElement.dir =
  'rtl'` no console.

## Fontes e licença

- **Inter** (400, 600, 700) e **Playfair Display** (700) têm licença SIL Open Font
  License 1.1. Os arquivos vieram do `new-portal` (`base/fonts/`); o Inter é da série
  3.x. Entram pelo `fonts.css`, carregado depois do LCP, e só baixam quando algum
  elemento usa a família.
- **`inter-fallback`** é o Arial com métricas ajustadas ao Inter, calibrado no Chrome:
  581,5px contra 581,8px de largura na mesma linha, e a mesma altura de parágrafo. O
  texto não pula quando o Inter chega.
- **GT Ultra Fine e Acumin Pro ExtraCondensed** têm licença comercial e ficam fora do
  repo: tudo o que é commitado aqui é servido publicamente. Até a licença para a web
  ser confirmada, o display cai no Playfair Display e o condensado no Roboto Condensed.
  Confirmada a licença, basta o `@font-face` no `fonts.css`; nenhum token muda.
- Os arquivos do Inter têm cerca de 100KB cada, sem subset. Um subset latino os deixa
  perto de 25KB.

## Decisões em aberto

| # | Decisão | Recomendação |
| --- | --- | --- |
| 1 | Licença para a web de GT Ultra Fine e Acumin neste domínio | Confirmar com o Insper antes de portar os blocos com título display |
| 2 | Aplicar o design system à base do site: `body` em Inter, `h1`–`h6` nos estilos de texto, `--text-color` e cia. apontando para os semânticos. Muda a aparência de todas as páginas do demo | Fazer na Onda 0, num PR próprio |
| 3 | Tema escuro: o demo tem (`prefers-color-scheme` e `data-theme`), o portal não. Os semânticos são o ponto de troca, mas os valores escuros são decisão de design | Só tema claro até o design definir |
| 4 | `html { font-size: calc(16px * var(--fs)) }` ignora a fonte que o leitor configurou no navegador | Trocar `16px` por `100%` |
| 5 | As 31 propriedades físicas do código do demo | Converter quando cada bloco for mexido |
