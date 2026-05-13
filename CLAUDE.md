# scrollMonitor — Diretrizes para o agente

Este arquivo restringe o comportamento do Claude neste repositório. Leia-o no
início de cada sessão. Em caso de dúvida, pergunte — não infira a partir do
conhecimento de treinamento nem assuma convenções locais.

> Observação: o fluxo de pré-commit (`npm run precommit`, `npm run lint:check`)
> referenciado abaixo é introduzido pelo PR `chore/bootstrap-quality-gates`
> (#1). Enquanto esse PR não estiver mesclado em `master`, esses comandos
> podem não existir localmente — nesse caso, rode `npm test` e `npx eslint`
> manualmente e mencione a dependência ao abrir PRs.

## Índice de documentação

Ainda não existe diretório `docs/` neste repositório. A ser criado quando a
documentação por módulo for necessária.

## Regras centrais de fluxo

### Antes de começar

- Procure implementações existentes antes de escrever código novo. Duplicação
  é um problema maior do que reuso ligeiramente subótimo.
- Se a documentação (este arquivo ou `docs/`) contradisser o código real,
  **pergunte** o que fazer. Não reconcilie silenciosamente.
- Para mudanças não triviais, exponha o plano antes de implementar.

### Durante o trabalho

- Siga as convenções existentes no arquivo que você está editando. Se o
  arquivo tem um estilo, mantenha-o.
- **Sem falhas silenciosas, sem fallbacks improvisados.** Coisas quebradas
  devem ser barulhentas para que sejam corrigidas. Não capture-e-ignore; não
  esconda configuração ausente com defaults; não adicione `try/catch` que
  engula erros.
- **Postura de TDD: pragmática.** Escreva testes para lógica não trivial
  (cálculos de viewport, eventos de scroll, ciclo de vida do watcher).
  Dispensáveis: módulos puramente de constantes, exemplos em `demos/`,
  scripts isolados.

### Antes de concluir uma tarefa

- Rode `npm run precommit` (ou, na ausência dele, `npm test` + `npx eslint
  src index.js test`) e garanta que passe. Se falhar por motivos alheios à
  mudança, explicite — não contorne.
- Verifique manualmente em pelo menos um dos `demos/*.html` quando a mudança
  afetar comportamento de scroll/viewport observável. Testes automatizados são
  necessários mas não suficientes para regressões visuais.
- Se você alterou código referenciado em `docs/` (quando existir) ou neste
  arquivo, atualize-os no mesmo commit. Se você adicionou uma nova regra ou
  processo, atualize este arquivo.

### Commits e PRs

- **Conventional commits** — `feat:`, `fix:`, `refactor:`, `docs:`, `chore:`,
  `test:`. Linha de assunto com até 72 caracteres, no modo imperativo.
- **Sempre crie um branch de feature** — nunca faça commit direto em `master`
  (convenção do time; o repositório `buzzmonitor/scrollMonitor` é read-only
  para a maioria dos contribuidores e exige PR a partir de fork).
- **Mensagens de commit, títulos e descrições de PR em pt-BR.** Código,
  caminhos e identificadores permanecem em inglês.
- Faça o staging por caminho explícito. Nunca use `git add .` ou
  `git add -A` — eles arrastam estado sujo não relacionado.
- Um PR por mudança lógica. Não misture refatorações não relacionadas com
  trabalho de feature.
- Todos os PRs têm como base o branch padrão (`master`), nunca outro branch
  de feature. Empilhamento local é aceitável; no GitHub, sempre `master`.
- PRs contêm apenas seus próprios commits. Se o branch foi criado a partir
  de outro branch de feature, faça `git rebase --onto master <branch-pai>`
  antes de enviar.
- Anote dependências de merge explicitamente no corpo do PR (ex.: "depende
  de #N para os comandos referenciados").

### Quando encontrar documentação desatualizada

Se encontrar docs que não batem com a realidade, não atualize silenciosamente.
Pergunte ao usuário qual lado está correto: o documento ou o código. A
discrepância frequentemente esconde um bug real ou um requisito perdido.

### Atualizando este arquivo

Quando adicionar uma nova regra, processo ou convenção que sessões futuras
precisem seguir, anexe-a a este arquivo. Quando adicionar um novo doc em
`docs/`, registre no índice acima. Mantenha este arquivo como única fonte
de verdade para o comportamento do agente.

## Comandos específicos da stack

- Testes: `npm test` (build via webpack + testem CI)
- Lint: `npm run lint` (eslint sobre `src`, `index.js`, `test`)
- Lint com baseline: `npm run lint:check`
- Precommit: `npm run precommit` (encadeia lint:check + test)
- Build: `npx webpack` (gera `scrollMonitor.js` a partir de `src/`)

> Os comandos `lint`, `lint:check` e `precommit` vêm do PR
> `chore/bootstrap-quality-gates` (#1). Antes do merge desse PR, use os
> comandos diretos: `npx eslint src index.js test` e `npm test`.

## Contexto do projeto

- **Maturidade:** produção. `scrollmonitor` é uma biblioteca publicada (v1.2.4)
  com consumidores externos. Preserve compatibilidade retroativa da API
  pública (`scrollMonitor`, `container.create`, `watcher.*`) a menos que
  receba instrução explícita para quebrá-la. Mudanças que quebram contrato
  exigem bump de major.
- **Arquitetura:** módulo de monitoramento de scroll baseado em watchers por
  elemento. Código-fonte em `src/` (`constants.js`, `container.js`,
  `watcher.js`); ponto de entrada em `index.js`; bundle compilado em
  `scrollMonitor.js`. Demos manuais em `demos/`. Testes em `test/tests.js`
  rodando via testem.
- **Fork:** este repositório é um fork em `buzzmonitor/scrollMonitor`. O
  upstream (`stutrek/scrollmonitor`) não deve ser modificado a partir daqui.
