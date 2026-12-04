# Modelo do referencia.md

`.scratch/porte-<bloco>/referencia.md` no repo de destino. Ele guarda o que o componente
faz hoje, medido, e é a fonte de verdade das asserções. Contém só valores e
comportamento observáveis; bugs do portal vão para os achados internos.

```markdown
# Referência: <bloco> (porte de `<NomeReact>`, `insper-portal/components/<nome>`)

**Fonte:** <PROD: página e data | React original renderizado (por que não PROD)>
**Variantes cobertas:** <com título / sem título / 1 item / N itens…>

## Original lido

- Arquivos e linhas: <pasta React (n), dependências que carregam comportamento (n)>
- Diálogo → props: <campo do diálogo → prop do Sling Model → efeito>
- Origem dos dados: <autoria | servidor (service X) | browser (endpoint Y)>

## Medidas

| Elemento / estado | Propriedade | Valor | Viewport |
|---|---|---|---|
| botão | altura | 48px | 1440 e 375 |
| item aberto | cor do botão | rgb(199, 50, 31) | 1440 |

## Comportamento

- <ação> → <resultado observado> (ex.: abrir o 2º item fecha o 1º)
- Teclado: <teclas e efeito>
- A11y: <aria-* presentes ou ausentes, papel dos elementos>
- Falhas: <o que o componente faz sem dados / com erro>

## Limites da referência

- <o que a referência não mostra: fonte diferente, tipografia global ausente no harness…>
```

A tabela de medidas é o que o `tdd` transforma em asserções; o mesmo número vai
para a tabela de evidência do PR. Valores de cor como o `getComputedStyle` devolve
(`rgb(...)`), para a asserção comparar sem conversão.
