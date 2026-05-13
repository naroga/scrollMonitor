# Eventos e Constantes

> **Baseline** — gerado automaticamente a partir do código em 2026-05-13.
> Revisado por: TBD. Refine antes de tratar como autoritativo.

## Propósito

Centraliza nomes de eventos, lista canônica `eventTypes`, flags de ambiente (`isOnServer`, `isInBrowser`) e `defaultOffsets`. Ponto único da verdade para o vocabulário público da API. (`src/constants.js:1-22`)

## Superfície pública

Exportadas por `src/constants.js` via `exports.*`:

| Nome | Valor | Local |
|---|---|---|
| `VISIBILITYCHANGE` | `'visibilityChange'` | `src/constants.js:1` |
| `ENTERVIEWPORT` | `'enterViewport'` | `src/constants.js:2` |
| `FULLYENTERVIEWPORT` | `'fullyEnterViewport'` | `src/constants.js:3` |
| `EXITVIEWPORT` | `'exitViewport'` | `src/constants.js:4` |
| `PARTIALLYEXITVIEWPORT` | `'partiallyExitViewport'` | `src/constants.js:5` |
| `LOCATIONCHANGE` | `'locationChange'` | `src/constants.js:6` |
| `STATECHANGE` | `'stateChange'` | `src/constants.js:7` |
| `eventTypes` | array com os 7 acima, nesta ordem | `src/constants.js:9-17` |
| `isOnServer` | `typeof window === 'undefined'` | `src/constants.js:19` |
| `isInBrowser` | `!isOnServer` | `src/constants.js:20` |
| `defaultOffsets` | `{top: 0, bottom: 0}` | `src/constants.js:22` |

## Semântica dos eventos

Inferida do código que os dispara em `src/watcher.js:58-106`:

- **`visibilityChange`** — disparado quando `isInViewport` muda (`src/watcher.js:90-92`) e também quando `isAboveViewport`/`isBelowViewport` mudam simultaneamente (caso "pulou direto"). (`src/watcher.js:68-71`)
- **`enterViewport`** — quando passa para `isInViewport = true`. (`src/watcher.js:60-62`) Também disparado em "pular completamente" combinado com `exitViewport`. (`src/watcher.js:78-81`)
- **`fullyEnterViewport`** — quando passa para `isFullyInViewport = true`. (`src/watcher.js:63-65`) Disparado em conjunto com `partiallyExitViewport` no caso "pulou sem nunca estar fully". (`src/watcher.js:74-77`)
- **`exitViewport`** — `isInViewport` foi de `true` para `false`. (`src/watcher.js:87-89`)
- **`partiallyExitViewport`** — `isFullyInViewport` foi de `true` para `false`. (`src/watcher.js:84-86`)
- **`locationChange`** — `top`/`bottom` mudaram após recálculo. (`src/watcher.js:151-153`)
- **`stateChange`** — qualquer um dos quatro booleans de viewport mudou. (`src/watcher.js:93-99`)

## Consumidores

- `src/container.js:1` — importa `isOnServer`, `isInBrowser`, `eventTypes`.
- `src/watcher.js:1-11` — importa todos os tipos de evento, `eventTypes` e `defaultOffsets`.
- `index.js:1` — importa `isInBrowser` para decidir se ancora no `document.body` ou em `null`.

## Invariantes visíveis no código

- `eventTypes` mantém a mesma ordem do array (validado pelo teste em `test/tests.js:77`).
- `isOnServer`/`isInBrowser` são calculados uma única vez no carregamento do módulo. Não se adaptam a mudanças de ambiente.
- `defaultOffsets` é compartilhado por referência: todo `ElementWatcher` sem `offsets` aponta para o mesmo objeto. (`src/watcher.js:19-20`) Mutar essa referência afetaria todos os watchers — TBD se isso é deliberadamente público.

## Lacunas conhecidas

- TBD: a constante `LOCATIONCHANGE` não dispara callback imediato em `on()` (`src/watcher.js:170-174` não inclui esse evento); confirmar se deveria.
- TBD: confirmar se o consumidor pode mutar `defaultOffsets` para mudar o padrão global, ou se é detalhe interno.
