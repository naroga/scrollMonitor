# Arquitetura

> **Baseline** — gerado automaticamente a partir do código em 2026-05-13.
> Revisado por: TBD. Refine antes de tratar como autoritativo.

## Propósito

Biblioteca JavaScript que observa elementos do DOM relativos ao viewport (ou a um container com scroll) e dispara callbacks quando eles entram, saem ou mudam de estado de visibilidade. Distribuída como bundle UMD chamado `scrollMonitor` (`webpack.config.js:9-11`).

## Entrypoint e bootstrap

Arquivo de entrada do bundle: `index.js`. Ele:

1. Importa flag de ambiente `isInBrowser` e a classe `ScrollMonitorContainer`. (`index.js:1-3`)
2. Instancia um container singleton ancorado em `document.body` quando em navegador, ou `null` quando em SSR. (`index.js:5`)
3. Calcula estado inicial via `setStateFromDOM(null)` e registra listeners de DOM via `listenToDOM()`. (`index.js:6-7`)
4. Expõe a instância em `window.scrollMonitor` quando em navegador. (`index.js:9-11`)
5. Exporta a instância como `module.exports`. (`index.js:13`)

O `webpack.config.js` produz um build UMD com `library: 'scrollMonitor'` e `umdNamedDefine: true` (`webpack.config.js:8-11`), com `UglifyJsPlugin` (`webpack.config.js:23-25`) e source map (`webpack.config.js:26`).

## Forma do sistema

```
scrollMonitor/
|-- index.js                  # bootstrap do singleton (UMD entry)
|-- src/
|   |-- constants.js          # tipos de evento + flags de ambiente
|   |-- container.js          # ScrollMonitorContainer (viewport raiz ou container)
|   `-- watcher.js            # ElementWatcher (estado por elemento)
|-- test/
|   |-- polyfills.js          # Function.prototype.bind para navegadores antigos
|   `-- tests.js              # suite mocha+chai (~41 cases)
|-- demos/                    # 9 paginas HTML + 1 JSON de dados
|-- scrollMonitor.js          # bundle UMD compilado (saida do webpack)
|-- scrollMonitor.js.map      # source map do bundle
|-- webpack.config.js
|-- testem.json               # runner de testes (testem + mocha + chai)
|-- .eslintrc.json
`-- package.json
```

## Fluxo de dados em runtime

1. Eventos `scroll` e `resize` (ou `attachEvent` em IE legado) chegam ao `DOMListener` do container. (`src/container.js:120-159`)
2. `DOMListener` chama `setStateFromDOM(event)`, que lê `scrollTop`, altura do viewport e altura do conteúdo. (`src/container.js:166-177`)
3. `setState` propaga novas dimensões; se viewport ou conteúdo mudaram de tamanho, todos os watchers recalculam sua posição via `recalculateLocation()`. (`src/container.js:179-195`)
4. `updateAndTriggerWatchers(event)` percorre os watchers duas vezes: primeiro `update()` para recalcular booleans de visibilidade, depois `triggerCallbacks(event)` para emitir callbacks. (`src/container.js:197-207`)

A separação em dois loops é intencional: garante que callbacks possam ler estado consistente de qualquer outro watcher. (comentário em `src/container.js:96`)

## Hierarquia de containers

`ScrollMonitorContainer.createContainer(item)` cria um sub-container ancorado em outro elemento com scroll. O sub-container recebe um `containerWatcher` no container pai (`src/container.js:75-77`), e watchers filhos compensam o offset agregado dos containers pais ao calcular posição absoluta. (`src/container.js:119-125` em `watcher.js`)

## Scripts npm

- `npm test` — `webpack; testem ci` (`package.json:25`)
- `npm start` — `webpack; testem` (modo interativo) (`package.json:26`)

## Detecção de ambiente

`isOnServer` é `true` quando `window` é `undefined` (`src/constants.js:19`). Quando ativo, `getViewportHeight`, `getContentHeight` e `scrollTop` retornam `0` (`src/container.js:5-7,16-18,34-36`), permitindo `require('scrollmonitor')` em ambiente Node sem lançar.

## Compatibilidade

- Suporte explícito a IE legado via `attachEvent`/`detachEvent`. (`src/container.js:131-156`)
- `passive: true` opcional, detectado por feature-detection. (`src/container.js:46-57`)
- Polyfill de `Function.prototype.bind` carregado nos testes. (`test/polyfills.js:1-27`)
- `babel-preset-es2015` + plugins `transform-es3-*` no build. (`webpack.config.js:17-20`)

## Lacunas conhecidas

- TBD: por que `documentHeight` é zerado antes de `update()` em `recalculateLocations`? (`src/container.js:113-116`)
- TBD: a duplicação entre `setStateFromDOM` (container.js:171) e a função local `calculateViewport` (container.js:82-92) é intencional ou resíduo de refactor?
- TBD: existe estratégia de throttle/debounce para `scroll`/`resize`? Não vi referência em `src/`.

## Documentos relacionados

- `docs/CONTAINER.md` — `ScrollMonitorContainer`
- `docs/WATCHER.md` — `ElementWatcher`
- `docs/EVENTS.md` — tipos de evento e constantes
- `docs/TESTING.md` — suite de testes
- `docs/DEMOS.md` — exemplos manuais
