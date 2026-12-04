# Teste visual com o Claude in Chrome

O Chrome do dev já está logado no author (Adobe IMS), e o insper.edu.br é público.
Ele é o browser deste teste. O browser embutido do app continua servindo para o
preview local (`localhost`).

## Ambientes

| Papel | URL | Código que roda |
|---|---|---|
| **Referência** (PROD, AEM SPA) | `https://www.insper.edu.br/pt/home` e páginas internas | portal React atual |
| **Dev, página limpa** | `https://<author>/content/<site>/<pagina>.html` | `main` do repo de destino |
| **Dev, Universal Editor** | `https://<author>/ui#/@<org>/aem/universal-editor/canvas/<author>/content/<site>/<pagina>.html` | `main` do repo de destino |
| Branch antes do merge | preview local (`test/eds-port.html`) ou `https://<branch>--<repo>--<owner>.aem.page/<pagina>` | a branch |

`<author>` vem da configuração do site do repo de destino: o `url` do mountpoint no
`fstab.yaml` (`https://<author>/bin/franklin.delivery/<owner>/<repo>/main`) ou a
configuração em tools.aem.live. `<site>` é a raiz do site no author (no `insper-eds`,
`/content/insper-eds`). `<org>` é o tenant IMS que aparece na URL quando o dev abre a UE
pelo console do AEM; pedir a URL a ele em vez de adivinhar.

O author serve o código da **`main`** (`/content/<site>.resource/...`). Um bloco numa
branch só aparece no dev depois do merge. Antes disso, o teste visual roda no preview
local ou no `aem.page` da branch.

**Página limpa para comparar; UE para a autoria.** A página limpa abre em largura
cheia, sem a moldura da UE. Na UE, o documento da página fica dois iframes abaixo,
todos do mesmo domínio:

```js
const page = document.querySelector('iframe').contentDocument
  .querySelector('iframe').contentDocument;   // documento de /content/<site>/<pagina>.html
```

O scroll da UE é de um container do iframe do meio, não da janela. Para posicionar um
bloco, ajustar o `scrollTop` desse container.

## Ordem de verificação: visual → lógica e CF → imagens → placeholders

### 1. Visual (prioridade)

1. **Os arquivos do bloco carregaram.** No documento da página, conferir
   `performance.getEntriesByType('resource')` filtrando `/blocks/`. `<bloco>.js` e
   `<bloco>.css` precisam de status 200; `data-block-status="loaded"` não basta, porque
   o `aem.js` marca `loaded` mesmo quando o JS dá 404. Um nome de bloco inesperado
   (ex.: `compartilhar` em vez de `share`) indica `template.name` errado no model.
2. **Mesma largura e mesmo estado nos dois lados.** Abrir PROD e o dev em abas do
   mesmo grupo (mesma janela, logo mesma largura). Pôr o componente no mesmo estado
   (fechado, aberto, hover) e tirar `zoom` com `save_to_disk` da mesma região dos dois.
3. **Medir com o mesmo script** nos dois documentos: estilos computados (fonte,
   tamanho, peso, cor, margens, padding, bordas) e geometria (caixa de cada item,
   posição relativa ao bloco). Registrar a tabela PROD × dev.
4. **Outras larguras:** a janela do Chrome é do dev, então redimensioná-la só com
   pedido dele. Em vez disso, criar no próprio documento um `<iframe>` da mesma
   página com `width` fixo (1024px, 375px) e medir dentro dele; é mesma origem nos
   dois lados (PROD e author), então o `contentDocument` é acessível.
5. **Antes do merge, simular no dev.** Para ver uma correção no author sem mergear,
   aplicá-la na aba: trocar a classe do bloco, ajustar `data-block-name` e
   `data-block-status="initialized"`, injetar o CSS novo num `<style>` e chamar
   `loadBlock` de `/scripts/aem.js`. Serve para medir; o teste definitivo continua
   sendo depois do merge.

Pronto quando cada diferença da tabela estiver explicada: desvio aceito na spec,
limite da referência (fonte do site) ou bug a corrigir.

### 2. Lógica e Content Fragments

No dev (página limpa): clique, teclado, estados exclusivos, dados vindos de CF
(mesmos valores que PROD mostra para o mesmo fragmento), links gerados (com
`window.open` interceptado) e chamadas de rede do bloco (status e corpo). Em PROD,
fazer a mesma sequência para comparar. Antes de clicar em "copiar", sobrescrever
`navigator.clipboard.writeText` nos dois.

### 3. Autoria (imagens, depois placeholders)

Na UE: o bloco aparece no seletor de componentes da seção; **inserido sem preencher
nada, já renderiza igual a PROD**; as instâncias que já existiam continuam
renderizando; os campos do painel
correspondem ao model; editar um campo atualiza a página; o bloco com itens deixa
adicionar, remover e reordenar itens; a instrumentação (`data-aue-prop` /
`data-aue-resource`) continua nos elementos depois do `decorate`. Os textos fixos
vêm da tabela de placeholders, não do painel (ver `autoria.md`).

**Editar conteúdo no author é escrita num ambiente compartilhado.** Só editar com o
pedido do dev, numa página de teste combinada, e desfazer a edição no fim.

## Achado de 13/11/2026 que originou esta referência

Na `index` do dev, `share` e `world-map` estavam mergeados e **quebrados**:
`/blocks/compartilhar/compartilhar.js` e `/blocks/mapa-m-ndi/mapa-m-ndi.js` deram 404,
e a página mostrava os campos como texto cru. Screenshot em
`new-portal/.docs-internos/eds-port-poc/screenshots/dev-share-worldmap-sem-js.png`.
O preview local não pega esse erro, porque o markup é escrito à mão com a classe
certa. O teste visual no dev pega.
