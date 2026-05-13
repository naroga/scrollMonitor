# Testes

> **Baseline** — gerado automaticamente a partir do código em 2026-05-13.
> Revisado por: TBD. Refine antes de tratar como autoritativo.

## Runner

- **Framework**: mocha + chai (`testem.json:2`)
- **Orquestrador**: testem (`testem.json`, dependência em `package.json:38`)
- **Browser de CI**: phantomjs (`testem.json:11-13`)
- **Stubs/mocks**: sinon (`testem.json:6`, `package.json:36`)

## Como rodar

- `npm test` — CI mode (`webpack; testem ci`). (`package.json:25`)
- `npm start` — modo interativo, abre runner em browser. (`package.json:26`)

Ambos os scripts compilam `scrollMonitor.js` via webpack antes de rodar — os testes carregam o bundle UMD, não o código-fonte direto (`testem.json:4-9`).

## Estrutura dos arquivos

- `test/tests.js` (510 linhas, ~41 cases) — única suite de testes.
- `test/polyfills.js` — `Function.prototype.bind` para navegadores que não o tinham. Carregado antes do sinon. (`testem.json:5-8`)

## Cobertura por área (mapeada por `describe`)

| Bloco | Local | Foco |
|---|---|---|
| `API` | `test/tests.js:65` | Forma do singleton e do watcher |
| `calculating locations` | `test/tests.js:88` (aprox.) | Resolução de `watchItem` (número, objeto, DOM) |
| `location booleans` | `test/tests.js` | `isInViewport`, `isFullyInViewport`, `isAbove/BelowViewport` |
| `setting offsets` | `test/tests.js` | `offsets` como número, `{top}`, `{bottom}`, ambos |
| `callback application` | `test/tests.js` | `on`/`off`/`one`, callback imediato |
| `events as the user scrolls` | `test/tests.js` | Disparo de eventos durante scroll real |
| `arguments and context` | `test/tests.js` | `this` do callback e argumentos passados |

Os blocos depois de `describe('events as the user scrolls')` usam `window.scrollTo` + `requestAnimationFrame` para simular scroll real (`test/tests.js:24-37,54-63`).

## Setup compartilhado

`test/tests.js` cria um `div` absolute de altura `2 * viewportHeight` em `#fixture` para servir como contexto de scroll. (`test/tests.js:39-52`) `setup` e `destroy` resetam `scrollTo(0,0)` e aguardam um `requestAnimationFrame`. (`test/tests.js:54-63`)

## Invariantes do harness

- Helpers redefinem as constantes de evento localmente (`test/tests.js:6-22`) em vez de importar de `src/constants.js`. Qualquer mudança em nomes/ordem precisa ser refletida nos dois lugares.
- Tests confiam em `window.scrollMonitor` (singleton global) — só funciona em modo browser, não em Node puro.
- `mocha.allowUncaught()` está comentado (`test/tests.js:4`) — uncaught errors quebram a suite.

## Lacunas conhecidas

- TBD: phantomjs está descontinuado desde 2018; ainda é o launcher real ou foi substituído localmente?
- TBD: não há cobertura para a ramificação SSR (`isOnServer === true`); confirmar se é deliberado.
- TBD: não há cobertura de `createCustomContainer()` nem de hierarquias profundas de `createContainer`.
- TBD: não há coverage report configurado.
