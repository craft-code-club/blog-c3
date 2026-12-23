# Diagramas Mermaid

Blocos ` ```mermaid ` em posts e eventos viram SVG inline durante o build
(`rehype-mermaid`, em `src/lib/mermaid.ts`). O navegador não baixa o Mermaid,
e o diagrama está no HTML estático, visível sem JavaScript.

```mermaid
flowchart LR
  A[Markdown] --> B[rehype-mermaid + Chromium] --> C[SVG no HTML]
```

## Requisito

`npm run dev` e `npm run build` precisam do Chromium do Playwright:

```bash
npx playwright install chromium             # local
npx playwright install --with-deps chromium # Linux limpo (CI, Docker)
```

Rode de novo quando a versão do `playwright` mudar.

## Comportamento

- Um diagrama com erro de sintaxe **derruba o build**, com a linha do erro.
- Cada diagrama é renderizado duas vezes, claro e escuro (`mermaid-dark-N`), e
  o CSS mostra o do tema atual.
- Temas e fonte ficam em `src/lib/mermaid.ts`. O tamanho das caixas é
  calculado com as fontes da máquina que faz o build.
- O estilo do SVG está em `src/app/globals.css` (`svg[id^="mermaid-"]`).
- O `package.json` força o `mermaid-isomorphic` a usar o mesmo `mermaid` do
  projeto (`overrides`); confira os diagramas ao atualizar qualquer um dos dois.
- Desde o Mermaid 13 os rótulos são texto SVG (sem HTML) e não há `themeCSS`;
  os diagramas C4 seguem o tema claro e o escuro.
- O SVG aumenta o HTML das páginas com muitos diagramas.
