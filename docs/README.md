# Documentação — scrollMonitor

> **Baseline** — gerado automaticamente a partir do código em 2026-05-13.
> Refine cada documento antes de tratar como autoritativo.

## Visão geral

- [`ARCHITECTURE.md`](./ARCHITECTURE.md) — forma do sistema, fluxo de dados, entrypoint e scripts.

## Módulos

- [`CONTAINER.md`](./CONTAINER.md) — `ScrollMonitorContainer` (viewport raiz e sub-containers).
- [`WATCHER.md`](./WATCHER.md) — `ElementWatcher` (estado por alvo observado).
- [`EVENTS.md`](./EVENTS.md) — tipos de evento, constantes e flags de ambiente.

## Operações

- [`TESTING.md`](./TESTING.md) — runner mocha+chai+testem, layout dos testes.
- [`DEMOS.md`](./DEMOS.md) — páginas HTML manuais em `demos/`.

## Observações

- Não há `docs/ADR/` neste baseline — ADRs documentam o "porquê" de decisões e devem ser escritos por humanos.
- Não há `docs/DATABASE.md` — o projeto não tem persistência.
- `docs/COMMANDS.md` foi omitido — só existem dois scripts npm, documentados em `ARCHITECTURE.md`.
