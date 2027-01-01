# CI (GitHub Actions)

| Workflow | Quando | O que faz |
| --- | --- | --- |
| `cloudflare-pages-deploy.yml` | PR e push na `main` | lint, validação do roadmap, build e deploy (preview no PR) |
| `tests.yml` | PR | testes e2e (Playwright), com resumo no PR; relatório como artefacto quando falha |
| `accessibility.yml` | PR | Lighthouse nas páginas de `.lighthouserc.json`, com as notas no PR |
| `docker-build-test.yml` | PR | constrói a imagem do `dockerfile`, sem a publicar |
| `codeql-analysis.yml` | PR, `main` e semanal | análise de segurança do código e dos workflows |

Os três workflows de PR também se podem correr à mão (`workflow_dispatch`).

## Versão do Node

O deploy, os testes e a acessibilidade leem a versão na linha
`FROM node:<versão> AS build-env` do `dockerfile`.

## Acessibilidade

A nota mínima é **0.94**, o valor mais baixo das páginas hoje (contraste e
ordem de headings). Suba para `1` quando o #1138 e os headings estiverem
corrigidos. Para correr localmente:

```bash
npm run build
npx --yes @lhci/cli@0.16.1 collect
npx --yes @lhci/cli@0.16.1 assert
```

## Timeouts

Cada job tem `timeout-minutes` com folga sobre a execução mais lenta observada.
Os passos `Run e2e tests` (10) e `Collect Lighthouse reports` (8) têm limite
próprio, menor que o do job, para que um passo preso falhe sem cancelar o job e
os passos de relatório ainda corram. Se os tempos normais subirem, ajuste os
valores.

## Checks obrigatórios

O ruleset da `main` exige `Build Pages`, `Deploy to Cloudflare Pages`, `CodeQL`
e `CodeQL Analyze (javascript)`. Renomear um destes jobs bloqueia os PRs.
Num PR de fork, os passos que comentam no PR não correm.
