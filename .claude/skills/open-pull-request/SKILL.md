---
name: open-pull-request
description: "Abre um PR contra buzzmonitor/scrollMonitor:master a partir do branch atual. Faz push para o remote 'fork', infere título/corpo em pt-BR a partir do diff e da story local correspondente, e cria o PR via gh. Use ao final de /implement-feature ou quando o usuário disser 'abre o PR'."
---

# open-pull-request

Cria um PR no GitHub a partir do branch atual. Conteúdo em pt-BR. Sem assinatura de IA.

## Pré-requisitos

- `gh` instalado e autenticado (`gh auth status`). Se não, pare e instrua.
- Branch atual **não é** `master`. Se for, pare.
- Working tree limpo (`git status` sem mudanças). Se sujo, pare e sinalize.
- Remote `fork` configurado apontando para o fork do usuário (`git remote -v` deve listar `fork`). Se não, pare e instrua a configurar.
- Remote `origin` deve apontar para `buzzmonitor/scrollMonitor`. Se não, pare.

## Fase 1 — Coletar contexto

Rode em paralelo:

```
git status
git diff master...HEAD
git log master..HEAD --oneline
git rev-parse --abbrev-ref HEAD
git diff --stat master...HEAD
```

Identifique:
- Arquivos modificados, adicionados, removidos.
- Quantos commits o branch tem.
- Tamanho da mudança (linhas adicionadas/removidas).

## Fase 2 — Localizar a story (se houver)

O nome do branch geralmente segue `<id>-<slug>` (ex.: `003-watcher-passive-option`). Extraia o `<id>`. Se `.claude/stories/<id>.md` existir, leia-o — ele fornece título, contexto e critérios de aceitação que vão ao corpo do PR.

Se o branch não casa com esse padrão (ex.: `chore/...`, `fix/...`, branches manuais), pule esta fase. O usuário fornecerá título e corpo.

## Fase 3 — Inferir tamanho e categoria

O repositório `buzzmonitor/scrollMonitor` não tem labels customizadas configuradas. **Não invente labels.** Verifique com:

```
gh label list --repo buzzmonitor/scrollMonitor --limit 100
```

Aplique apenas labels que **existem** no repositório. Se nenhuma label customizada existir, abra o PR sem labels.

## Fase 4 — Compor título

Regras:
- Em pt-BR.
- Imperativo curto (até 70 caracteres).
- Sem ponto final.
- Sem número de issue/story no título.
- Sem assinatura/atribuição.
- Conventional commits no prefixo: `feat:`, `fix:`, `refactor:`, `docs:`, `chore:`, `test:`.

Exemplos:
- `feat(watcher): adicionar opção passive para listeners de scroll`
- `fix(container): corrigir cálculo de viewport quando elemento foi removido`
- `chore: adicionar toolkit de agents (.claude/agents + .claude/skills)`

Confirme o título com o usuário via `AskUserQuestion` antes de criar o PR.

## Fase 5 — Compor corpo

Template em pt-BR:

```markdown
## Resumo

<2-4 bullets descrevendo a mudança em alto nível>

## Contexto

<1 parágrafo: por que essa mudança existe; qual problema resolve. Se houver story em .claude/stories/<id>.md, parafraseie o contexto de lá (NÃO inclua o caminho — .claude/stories é local e ignorado pelo git).>

## Mudanças notáveis

- <ponto técnico relevante para o revisor>
- <decisão de design que merece atenção>

## Testes

- `npm test` verde (build webpack + testem CI).
- `npx eslint src index.js test` sem violações novas.
- <verificação manual em demo, quando aplicável: "verificado em demos/basic.html no Chrome">

## Dependências

<Se este branch depende de outro PR aberto, declare explicitamente:
"Depende do PR #N para os comandos `npm run lint:check` e `npm run precommit` referenciados em CLAUDE.md.">

<Caso contrário, omita esta seção.>

## Notas para o revisor

<Eventual contexto adicional: trade-offs considerados, alternativas descartadas, riscos conhecidos.>
```

**Regras de conteúdo:**
- Em pt-BR.
- Sem `Co-Authored-By`, sem "Generated with Claude", sem qualquer atribuição de IA.
- Não cite o caminho `.claude/stories/...` no corpo público do PR — esses arquivos são locais e ignorados pelo git, citá-los confunde o revisor.
- Se o PR fecha automaticamente alguma issue do GitHub, use `Closes: #N` no final do corpo. Stories locais NÃO viram `Closes:`.

## Fase 6 — Push

```
git push -u fork <branch-name>
```

Se o branch já estava enviado, isso vira fast-forward.

## Fase 7 — Criar o PR

Use HEREDOC para preservar formatação:

```
gh pr create \
  --repo buzzmonitor/scrollMonitor \
  --base master \
  --head naroga:<branch-name> \
  --title "<título em pt-BR>" \
  --body "$(cat <<'EOF'
<corpo composto na Fase 5>
EOF
)"
```

Notas:
- `--repo buzzmonitor/scrollMonitor` força o PR contra o repositório upstream (não o fork).
- `--head naroga:<branch>` usa o fork como origem.
- Sem `--reviewer`. Sem `--assignee`. (O usuário pediu explicitamente: sem revisores.)
- Se `gh` falhar com "no commits between master and HEAD", verifique se o branch foi rebaseado em cima de master atualizado.

## Fase 8 — Reportar

Imprima:
- URL do PR retornada por `gh`.
- Número do PR.
- Título final.
- Eventuais labels aplicadas.

## Regras invariantes

- **Nunca** abre PR contra outro branch que não `master`.
- **Nunca** abre PR a partir de `master` local.
- **Nunca** adiciona reviewers automaticamente.
- **Nunca** adiciona assinatura de IA no título ou corpo.
- **Sempre** confirma título com o usuário antes de criar.
- **Sempre** verifica que o working tree está limpo antes de fazer push.
- **PR sempre contém apenas commits do branch atual** (`git log master..HEAD --oneline`). Se houver commits "viajados" de outro branch, pare e instrua rebase.
