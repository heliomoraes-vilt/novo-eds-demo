---
status: accepted
---

# Reescrever cada componente React como bloco EDS, sem reaproveitar o React

Os componentes do portal são React 16 com `styled-components`, montados pelo SPA Editor a
partir do `model.json` e alimentados por Sling Models. No EDS não há build nem framework:
cada componente vira um bloco em JavaScript puro que decora o HTML entregue pelo servidor,
com CSS escopado em `.<bloco>`. O React original é a **referência** (visual, estados,
regras, dados), lida inteira e medida em PROD; o código não é portado.

## Considered Options

- **Montar o React dentro de um bloco** (bundle por bloco): traz de volta build, hidratação
  e o peso de JavaScript que derruba o Lighthouse, e mantém duas formas de autoria.
- **Web components compartilhados com o portal**: acopla a cadência dos dois sites durante
  a convivência e ainda exige build.

## Consequences

- O que o Sling Model resolvia no servidor (Content Fragments, GraphQL, árvore de páginas,
  configurações) precisa de uma nova casa, decidida bloco a bloco: campo autorado, dado
  buscado no browser a partir de um endpoint publicado, ou valor fixo no bloco quando
  nenhuma instância de PROD o varia.
- A ordem de prioridade de cada porte é: visual → lógica e Content Fragments → autoria de
  imagens → placeholders de texto. O bloco chega pronto sem depender de autoria.
- Roteamento do `react-router` vira páginas reais; estado global do SPA (`contexts/`) vira
  estado por bloco ou módulo em `scripts/`.
