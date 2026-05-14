---
name: implement-feature
description: "Orquestra a implementação de uma story local (.claude/stories/<id>.md) em ondas paralelas. Cria branch, divide em sub-tarefas isoladas por arquivo, despacha o agente js-library-implementer por sub-tarefa, monitora conclusão e chama /open-pull-request ao final. Use com /implement-feature <id> ou 'implementa a story 003'."
---

# implement-feature

Orquestrador. **Não edita código de aplicação.** Apenas: git, divisão em sub-tarefas, despacho de agentes, monitoramento, abertura de PR.

## Argumento

`$ARGUMENTS` = ID da story (ex.: `003`) ou caminho do arquivo (`.claude/stories/003.md`).

## Pré-requisitos

- Branch atual deve ser `master`. Se não for, peça confirmação para sair do branch atual.
- Working tree limpo (`git status` sem mudanças não-commitadas). Se sujo, pare e sinalize.
- A story existe em `.claude/stories/<id>.md`. Se não, pare.
- O agente `js-library-implementer` existe em `.claude/agents/`. Se não, pare e instrua o usuário a rodar o bootstrap.

## Fase 1 — Ler a story

Leia `.claude/stories/<id>.md` integralmente. Extraia:

- Título (vira o sumário do PR).
- Escopo dentro/fora.
- Critérios de aceitação.
- Arquivos prováveis.
- Quebra de contrato (sim/não).

## Fase 2 — Criar branch

Convenção de nome: `<id>-<slug-kebab-do-título>`. Exemplo: `003-watcher-passive-option`.

```
git checkout master
git pull --ff-only origin master
git checkout -b <branch-name>
```

Se o branch já existe localmente ou no remoto, pare e pergunte ao usuário se quer continuar nele ou criar um novo.

## Fase 3 — Planejar ondas

Decomponha a story em sub-tarefas seguindo estas regras:

1. **Isolamento por arquivo:** nenhuma sub-tarefa de uma mesma onda pode tocar o mesmo arquivo de outra.
2. **Onda 1 = fundações:** constantes novas em `src/constants.js`, mudanças de schema/eventos. Sempre uma sub-tarefa só.
3. **Ondas seguintes:** features que dependem da onda 1 (lógica em `watcher.js`, `container.js`, integração no `index.js`).
4. **Testes acompanham a implementação na mesma sub-tarefa** (não criam onda própria).
5. **Documentação acompanha a implementação na mesma sub-tarefa.**
6. Limite prático: **máximo 4 sub-tarefas por story**. Stories maiores devem ser divididas em múltiplas stories.

Para stories triviais (1 arquivo, 1 mudança), pule a divisão — uma única sub-tarefa.

## Fase 4 — Gravar sub-tarefas

Crie `.claude/stories/<id>/` (diretório) e dentro dele um arquivo por sub-tarefa: `sub-1.md`, `sub-2.md`, …

Template de cada sub-tarefa:

```markdown
# Story <id> · Sub-tarefa <n> · Onda <w>

> Status: pendente · Depende de: <sub-tarefas das ondas anteriores ou "nenhuma">

## Objetivo

<1 parágrafo: o que essa sub-tarefa entrega>

## Arquivos a modificar (escopo exclusivo)

- `src/<arquivo>.js`
- `test/tests.js` (testes da própria sub-tarefa)
- `docs/<UNIDADE>.md` (quando aplicável)

> Nenhuma outra sub-tarefa desta onda toca esses arquivos.

## Critérios de aceitação

- [ ] <critério específico desta sub-tarefa>
- [ ] Testes correspondentes adicionados em `test/tests.js`.
- [ ] `npm test` verde.
- [ ] `npx eslint src index.js test` sem violações novas.

## Notas

<armadilhas conhecidas, links para módulos relacionados>

## Status

- [ ] Concluída
- Commit(s): <preenchido pelo agente ao concluir>
```

Mostre o plano (lista de sub-tarefas com arquivos e onda) ao usuário e confirme via `AskUserQuestion` antes de prosseguir.

## Fase 5 — Executar ondas

Para cada onda **em sequência**:

1. Liste as sub-tarefas da onda atual.
2. Para cada sub-tarefa da onda, lance o agente `js-library-implementer` **em paralelo**. Passe como contexto:
   - Caminho absoluto do arquivo da sub-tarefa (`.claude/stories/<id>/sub-<n>.md`).
   - Caminho absoluto da story-mãe (`.claude/stories/<id>.md`).
   - Nome do branch.
3. Aguarde **todos** os agentes da onda concluírem antes de iniciar a próxima.
4. Após cada onda, rode localmente:
   - `git pull --ff-only` (caso outro agente tenha feito push).
   - `npm test` — se vermelho, identifique qual sub-tarefa quebrou e relance só aquele agente para corrigir.
   - `npx eslint src index.js test` — idem.
5. Se uma sub-tarefa não completar em uma tentativa, relance o agente apontando para o mesmo arquivo (ele lê o status atual e retoma).

Você **nunca edita código de aplicação** durante a execução. Sua função é coordenar.

## Fase 6 — Verificação final

Antes de abrir PR:

- [ ] Todas as sub-tarefas marcadas como concluídas em seus arquivos `.md`.
- [ ] Critérios de aceitação da story-mãe satisfeitos (releia `.claude/stories/<id>.md`).
- [ ] `npm test` verde.
- [ ] `npx eslint src index.js test` sem violações novas.
- [ ] `git status` limpo (todos os commits enviados ao remoto do branch).
- [ ] `git log master..HEAD --oneline` mostra apenas commits desta story.

Se algo falha, **não abra PR**. Diagnostique, relance agente apropriado ou peça intervenção do usuário.

## Fase 7 — Abrir PR

Invoque o skill `/open-pull-request` passando o ID da story como contexto. Ele cuida de:

- Inferir tamanho/categoria.
- Escrever título e corpo em pt-BR.
- Fazer push para o remote `fork`.
- Criar o PR contra `buzzmonitor/scrollMonitor:master`.

## Fase 8 — Reportar

Imprima:

- URL do PR.
- Resumo de 2-3 linhas do que foi entregue.
- Eventuais notas para o revisor (ex.: dependência de outro PR, decisão de design não trivial).

## Regras invariantes

- **Orquestrador nunca edita src/, test/, docs/, index.js.** Apenas git e markdown em `.claude/stories/`.
- **Stage por caminho explícito** quando atualizar arquivos de sub-tarefa. Nunca `git add .` ou `git add -A`.
- **Branch de feature sempre parte de `master` atualizado.** Sem empilhamento sobre outro branch de feature.
- **PR sempre contra `master`** do remote `origin` (buzzmonitor/scrollMonitor).
- **Push sempre para o remote `fork`** (origin é read-only para a maioria dos contribuidores).
- **Sem assinatura de IA** em commits, no PR ou nos arquivos de sub-tarefa.
- **Conteúdo em pt-BR**; identificadores, comandos, caminhos em inglês.
- Se uma sub-tarefa precisar tocar arquivo que outra sub-tarefa da mesma onda também toca, **redivida** as ondas — isolamento por arquivo é regra dura.
