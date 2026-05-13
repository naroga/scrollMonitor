# ElementWatcher

> **Baseline** — gerado automaticamente a partir do código em 2026-05-13.
> Revisado por: TBD. Refine antes de tratar como autoritativo.

## Propósito

Mantém o estado de visibilidade de um único alvo observado relativo ao viewport de um `ScrollMonitorContainer`. O alvo (`watchItem`) pode ser um elemento DOM, um número (posição em pixels), ou um objeto `{top, bottom}`. (`src/watcher.js:13-28`, `src/watcher.js:108-145`)

## Superfície pública

Construtor: `ElementWatcher(containerWatcher, watchItem, offsets)`. Instâncias são criadas pelo container via `container.create(item, offsets)`. (`src/container.js:231`)

### Métodos no protótipo

- `on(event, callback, isOne)` — registra callback; dispara imediatamente se o elemento já se encontra no estado solicitado. (`src/watcher.js:166-186`)
- `off(event, callback)` — remove o primeiro callback que casa. (`src/watcher.js:187-198`)
- `one(event, callback)` — registra callback que dispara uma única vez (delega para `on(..., true)`). (`src/watcher.js:199-201`)
- `recalculateSize()` — recalcula `height` e `bottom` a partir de `offsetHeight` do elemento. (`src/watcher.js:202-205`)
- `update()` — recalcula booleans `isAboveViewport`, `isBelowViewport`, `isInViewport`, `isFullyInViewport`. (`src/watcher.js:206-213`)
- `destroy()` — remove do array de watchers do container e zera arrays de callbacks. (`src/watcher.js:214-221`)
- `lock()` / `unlock()` — congela recálculo de posição via `recalculateLocation`. (`src/watcher.js:223-228`)
- Shorthands por evento: `visibilityChange(cb, isOne)`, `enterViewport`, `fullyEnterViewport`, `exitViewport`, `partiallyExitViewport`, `locationChange`, `stateChange`. Gerados em loop via `eventHandlerFactory`. (`src/watcher.js:231-240`)

### Atribuídos no construtor (públicos)

- `watchItem`, `container`, `offsets`, `callbacks`, `locked` (`src/watcher.js:16-36`)
- `triggerCallbacks(event)` — atribuído como método de instância (não no protótipo) porque depende de closure sobre `wasInViewport` e similares. (`src/watcher.js:58-106`)
- `recalculateLocation()` — atribuído como método de instância pelo mesmo motivo (usa `triggerCallbackArray` em closure). (`src/watcher.js:108-154`)

### Propriedades calculadas

`top`, `bottom`, `height`, `isAboveViewport`, `isBelowViewport`, `isInViewport`, `isFullyInViewport`. (`src/watcher.js:128-129,147-149`, `src/watcher.js:207-211`)

## Dependências

- `./constants` — para tipos de evento, `eventTypes` e `defaultOffsets` (`src/watcher.js:1-11`)
- Container pai via `containerWatcher` (passado no construtor) — leitura de `viewportTop`, `viewportBottom`, `documentHeight`, `watchers[]`, `latestEvent`. (`src/watcher.js:17`, várias)

## Invariantes visíveis no código

- `recalculateLocation` é no-op quando `this.locked === true`. (`src/watcher.js:108-111`)
- Para elementos DOM com `display: none`, `recalculateLocation` temporariamente desfaz o display para medir `getBoundingClientRect`, depois restaura. (`src/watcher.js:114-118,131-133`)
- Offsets são absorvidos em `top`/`bottom` (subtrai do topo, soma no fundo) — efetivamente alarga a "zona viva" do watcher. (`src/watcher.js:147-149`)
- `triggerCallbackArray` itera em ordem reversa para permitir splice in-loop de listeners marcados como `isOne`. (`src/watcher.js:49-56`)
- `on()` dispara o callback imediatamente quando o estado atual já satisfaz o evento solicitado, antes mesmo de adicionar à lista de callbacks. (`src/watcher.js:168-179`)
- `on()` lança erro com lista de eventos válidos se o tipo for desconhecido. (`src/watcher.js:184`)
- `update()` define `isInViewport` por interseção estrita; `isFullyInViewport` também é `true` quando o watcher é maior que o viewport e o engloba (`isAboveViewport && isBelowViewport`). (`src/watcher.js:210-211`)
- `LOCATIONCHANGE` só dispara após a primeira medida (`previousTop`/`previousBottom` definidos) e somente se algum dos valores mudou. (`src/watcher.js:151-153`)

## Resolução de `watchItem`

`recalculateLocation` diferencia três tipos pelo formato do `watchItem`:

1. **Elemento DOM** (`nodeName` presente): mede via `getBoundingClientRect`, soma `container.viewportTop`, subtrai offset agregado dos containers ancestrais. (`src/watcher.js:114-129`)
2. **Número** (`watchItem === +watchItem`): posição fixa. Positivo = a partir do topo; negativo = `documentHeight - watchItem`. (`src/watcher.js:135-141`)
3. **Objeto** `{top, bottom}`: usa as propriedades direto. (`src/watcher.js:142-145`)

## Lacunas conhecidas

- TBD: em (2), `documentHeight - watchItem` com `watchItem` negativo soma os valores (subtrai um negativo). Isso é intencional? O nome do bloco é "número negativo" pelo `else`. (`src/watcher.js:138-140`)
- TBD: `recalculateSize` (`src/watcher.js:202-205`) só faz sentido para DOM nodes (usa `offsetHeight`); não há guarda para os outros dois tipos.
- TBD: bloco do `triggerCallbacks` em `src/watcher.js:68-82` tem semântica densa (cobre "pular completamente sobre o elemento"); confirmar com cenário de teste.
- TBD: `on()` dispara callback imediato apenas para alguns eventos (`src/watcher.js:170-174`); por que `STATECHANGE` e `LOCATIONCHANGE` ficam de fora?

## Testes

A maior parte de `test/tests.js` exercita o watcher: cálculo de localização (`test/tests.js:108-...`), booleans de viewport (`describe('location booleans')`), offsets, callbacks (`describe('callback application')`), eventos em scroll (`describe('events as the user scrolls')`).
