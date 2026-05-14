---
name: create-story
description: "Cria uma story local em .claude/stories/<id>.md a partir de uma descrição curta. Faz exploração no código, entrevista o usuário para preencher lacunas, e grava um arquivo markdown estruturado com critérios de aceitação. Use quando o usuário disser 'cria uma story para X' ou /create-story <descrição>."
---

# create-story

Cria uma story localmente em `.claude/stories/<id>.md`. Stories ficam apenas em disco, sem GitHub Issues — o projeto optou por arquivos de memória local.

## Argumento

`$ARGUMENTS` = descrição curta da feature/bug. Pode estar em pt-BR.

Se vier vazio, peça uma descrição inicial antes de prosseguir.

## Fase 1 — Exploração do código

Antes de entrevistar, contextualize-se. Lance até 3 agentes `Explore` em paralelo, cada um com um foco:

1. **Módulo afetado** — qual arquivo de `src/` provavelmente sofre mudança (`constants.js`, `container.js`, `watcher.js`)? Quais funções/classes estão envolvidas?
2. **Features similares** — busque commits anteriores com escopo parecido (`git log --oneline -- src/`). Padrões existentes têm precedência.
3. **Cobertura de teste** — o que `test/tests.js` já cobre da área afetada? Há lacunas conhecidas?

Se a descrição for trivial (typo, mudança de uma linha), pule a exploração — não vale o overhead.

## Fase 2 — Entrevista dinâmica

Use a ferramenta `AskUserQuestion` para preencher lacunas. As perguntas são **dinâmicas e dependem do que ficou ambíguo na exploração**, não um checklist fixo. Categorias possíveis (cubra apenas as relevantes):

- **História do usuário** — quem usa, o que precisa, por quê.
- **Escopo** — o que está dentro / fora. Cite explicitamente o que NÃO será feito.
- **Casos de borda** — elementos fora do DOM, containers aninhados, scroll em iframe, eventos `resize`.
- **API pública** — adiciona método novo? Muda assinatura existente? Se sim, bump de major é necessário.
- **Compatibilidade retroativa** — quebra contrato? Documentado em `CLAUDE.md` como restrição forte.
- **Critérios de aceitação** — lista verificável (cada item deve ser testável manualmente ou via `npm test`).
- **Importância / urgência** — opcional; usado pelo orquestrador para priorizar.

Não pergunte algo que a exploração já respondeu.

## Fase 3 — ID da story

O ID é o próximo número sequencial em `.claude/stories/`. Calcule via:

```
ls .claude/stories/ 2>/dev/null | grep -E '^[0-9]+\.md$' | sed 's/\.md$//' | sort -n | tail -1
```

Se vazio, comece em `001`. Senão, incremente. Use largura fixa de 3 dígitos (`001`, `042`, `137`).

## Fase 4 — Confirmação

Antes de gravar, mostre ao usuário o **título** e o **resumo** propostos e confirme via `AskUserQuestion`. Permita edições.

## Fase 5 — Gravar

Crie o arquivo `.claude/stories/<id>.md` com o template abaixo. Use pt-BR no conteúdo. Não adicione assinatura de IA.

```markdown
# <id>: <título imperativo curto>

> Status: aberto · Criada em: <YYYY-MM-DD> · Autor: <git config user.name ou "naroga">

## Contexto

<1-3 parágrafos: por que essa mudança existe, qual problema resolve, qual usuário/consumidor afeta>

## Escopo

**Dentro:**
- <item>
- <item>

**Fora:**
- <item explicitamente excluído>

## Critérios de aceitação

- [ ] <critério verificável 1>
- [ ] <critério verificável 2>
- [ ] Testes automatizados em `test/tests.js` cobrem o caminho principal e ao menos um caso de borda.
- [ ] `npm test` verde após as mudanças.
- [ ] `npx eslint src index.js test` sem violações novas.
- [ ] Documentação em `docs/` e/ou `README.md` atualizada (quando aplicável).

## Notas técnicas

- **Arquivos prováveis:** <lista de src/* afetados>
- **API pública afetada:** <sim/não — se sim, qual>
- **Quebra de contrato:** <sim/não — se sim, justifique bump de major>
- **Riscos:** <eventos perdidos, regressão de performance, etc.>

## Referências

- <links para issues upstream, PRs anteriores, commits>
```

## Fase 6 — Reportar

Imprima o caminho absoluto da story criada e um resumo de 1-2 linhas. Não rode mais nada.

## Regras invariantes

- **Nunca** crie issue no GitHub. Stories vivem apenas em `.claude/stories/`.
- **Nunca** adicione assinatura de IA no arquivo.
- **Nunca** sobrescreva uma story existente sem confirmação explícita.
- Conteúdo em pt-BR; identificadores, comandos e caminhos em inglês.
- O diretório `.claude/stories/` está em `.gitignore` — stories não são versionadas.
