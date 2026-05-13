# Demos

> **Baseline** — gerado automaticamente a partir do código em 2026-05-13.
> Revisado por: TBD. Refine antes de tratar como autoritativo.

## Propósito

`demos/` contém páginas HTML standalone que carregam `scrollMonitor.js` e exercitam cenários reais no browser. Servem como prova manual de comportamento e como playground para depuração.

## Inventário

Cada arquivo é uma página independente, carregada diretamente do disco ou via servidor estático.

| Arquivo | Local | Cenário (inferido pelo nome — TBD validar abrindo cada página) |
|---|---|---|
| `fixed.html` | `demos/fixed.html` | Elementos com `position: fixed` interagindo com viewport |
| `list.html` | `demos/list.html` | Lista longa observada (consome `listdata.json`) |
| `listdata.json` | `demos/listdata.json` | Dataset alimentando `list.html` / `listInDiv.html` |
| `listInDiv.html` | `demos/listInDiv.html` | Lista dentro de um container com scroll próprio |
| `divInADiv.html` | `demos/divInADiv.html` | Container aninhado em container — exercita `createContainer` |
| `stress.html` | `demos/stress.html` | Teste de carga com muitos watchers |
| `stressTestInDiv.html` | `demos/stressTestInDiv.html` | Variante do stress dentro de container com scroll |
| `scoreboard.html` | `demos/scoreboard.html` | TBD: cenário não óbvio pelo nome |
| `reloadTest.html` | `demos/reloadTest.html` | TBD: provavelmente comportamento em reload/restauração de scroll |
| `vh-units.html` | `demos/vh-units.html` | Unidades `vh` no CSS interagindo com `viewportHeight` |

## Como usar

Os arquivos referenciam `../scrollMonitor.js` (TBD confirmar nos `<script>` tags). Para rodar: build com `webpack` e sirva o diretório raiz com qualquer servidor estático.

## Lacunas conhecidas

- TBD: confirmar o cenário exato de `scoreboard.html` e `reloadTest.html` lendo cada arquivo.
- TBD: nenhuma das demos está automatizada — todas são inspeção visual manual.
- TBD: não há índice navegável dentro de `demos/` (nenhum `index.html`).
