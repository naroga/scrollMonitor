# ScrollMonitorContainer

> **Baseline** — gerado automaticamente a partir do código em 2026-05-13.
> Revisado por: TBD. Refine antes de tratar como autoritativo.

## Propósito

Representa um viewport observável — o `document.body` por padrão, ou qualquer elemento com scroll próprio. Mantém o conjunto de `ElementWatcher`s associados, escuta eventos de `scroll`/`resize` e propaga atualizações em lote para todos os watchers. (`src/container.js:60-241`)

## Superfície pública

Singleton exportado por `index.js` (instância de `ScrollMonitorContainer` ancorada em `document.body`). Métodos disponíveis após o bootstrap:

- `create(item, offsets)` — cria um `ElementWatcher` para um elemento DOM, selector string, número ou objeto `{top, bottom}`. (`src/container.js:225-234`)
- `beget(item, offsets)` — alias de `create`. (`src/container.js:236-238`)
- `createContainer(item)` — cria um sub-container para elementos com scroll próprio; auto-inicializa estado e listeners. (`src/container.js:213-223`)
- `createCustomContainer()` — cria container sem item; uso não óbvio no código. (`src/container.js:209-211`)
- `update()` — força recálculo de viewport + watchers. (`src/container.js:109-112`)
- `recalculateLocations()` — zera `documentHeight` e força `update()` (usado quando o layout mudou fora de scroll/resize). (`src/container.js:113-116`)
- `listenToDOM()` — registra listeners de `scroll`/`resize`. (`src/container.js:120-159`)
- `destroy()` — noop por padrão; sobrescrito por `listenToDOM` para remover listeners. (`src/container.js:138-157`, `src/container.js:161-164`)
- `setStateFromDOM(event)` — relê dimensões e dispara `setState`. (`src/container.js:171-177`)
- `setState(viewportTop, viewportHeight, contentHeight, event)` — atualiza estado e propaga aos watchers. (`src/container.js:179-195`)

Propriedades públicas após bootstrap: `viewportTop`, `viewportBottom`, `viewportHeight`, `documentHeight`, `contentHeight`, `watchers[]`, `eventTypes`, `latestEvent`, `item`. (`src/container.js:60-77`, `src/container.js:182-186`)

## Tipos-chave

| Símbolo | Local | Função |
|---|---|---|
| `ScrollMonitorContainer` | `src/container.js:60` | Classe que agrupa viewport + watchers |
| `getViewportHeight(element)` | `src/container.js:4-13` | Mede altura do viewport (window ou elemento) |
| `getContentHeight(element)` | `src/container.js:15-31` | Mede altura do conteúdo (max de várias propriedades em `document.body`) |
| `scrollTop(element)` | `src/container.js:33-44` | Lê `pageYOffset`/`scrollTop` com fallbacks |
| `useCapture` | `src/container.js:57` | Opções do `addEventListener` (passive quando suportado) |

## Dependências

- `./constants` — para `isOnServer`, `isInBrowser`, `eventTypes` (`src/container.js:1`)
- `./watcher` — instancia `Watcher` em `create()` (`src/container.js:2`, `src/container.js:231`)

## Invariantes visíveis no código

- Em SSR (`isOnServer === true`), `getViewportHeight`, `getContentHeight` e `scrollTop` retornam `0` — listeners de DOM não são registrados (`listenToDOM` é guardado por `isInBrowser`, `src/container.js:121`).
- `update()` faz dois loops separados sobre `watchers`: primeiro `update()`, depois `triggerCallbacks()`. Comentário explícito diz que isso garante que callbacks vejam estado consistente. (`src/container.js:96-106`)
- Watchers são percorridos com `while (i--)` (iteração reversa) — permite remoção segura durante o loop (usado por listeners "one" em `triggerCallbackArray`, `src/watcher.js:49-56`).
- `recalculateLocations` zera `documentHeight` antes de chamar `update`, forçando recálculo mesmo se a altura medida coincidir com a anterior. (`src/container.js:113-116`)
- Suporte a `addEventListener` é detectado em runtime; ramo `attachEvent` para IE 8 e inferior. (`src/container.js:122,129`)
- `destroy()` em sub-container destrói também `this.containerWatcher`; container raiz não tem `containerWatcher`. (`src/container.js:142,151`)

## Particularidades

- `getContentHeight` em `document.body` retorna o máximo entre cinco medidas (`scrollHeight`/`offsetHeight`/`clientHeight` em `body` e `documentElement`) — abordagem "jQuery", comentário no código. (`src/container.js:20-27`)
- Feature-detection para `passive: true`: cria um objeto com getter espião e tenta registrar listener `'test'`. (`src/container.js:46-56`)
- `createContainer` aceita string CSS selector ou objeto com `length > 0` (jQuery-like). (`src/container.js:213-218`, mesma lógica em `create`, `src/container.js:226-230`)

## Lacunas conhecidas

- TBD: `createCustomContainer()` (`src/container.js:209-211`) cria container sem item nem parentWatcher; qual cenário de uso?
- TBD: a propriedade `contentHeight` é lida em `setState` (`src/container.js:180,186`) mas inicializada como `documentHeight` no construtor (`src/container.js:68`). Por que dois nomes para a mesma medida?
- TBD: não há throttle/rAF entre `scroll` e `update()` — confirmar se isso é intencional (delegado ao chamador) ou gargalo conhecido.

## Testes

Cobertura via `test/tests.js` (mocha+chai). API do container testada em `describe('API')` (`test/tests.js:65-78`).
