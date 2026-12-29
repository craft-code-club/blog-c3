# Sitemap

`src/app/sitemap.ts` gera `/sitemap.xml` no build. Só declara `loc` e `lastmod`
(o Google ignora `changefreq` e `priority`).

## `lastmod` dos posts

Campo opcional no frontmatter, no formato `YYYY-MM-DD`:

```yaml
date: '2025-05-15'
lastmod: '2025-05-17'
```

Preencha quando o **conteúdo** mudar (não para título, tópicos ou correções
pequenas). Sem ele, vale a `date`. Um valor inválido, futuro ou anterior à
`date` quebra o build. O mesmo valor sai em `dateModified` nos dados estruturados.

## Outras páginas

| Página | `lastmod` |
| --- | --- |
| Evento realizado | data do evento |
| Evento por acontecer | sem `lastmod` |
| Home, blog, tópicos, eventos e `/events/past/N` | conteúdo mais recente que mostram |
| Páginas fixas | data escrita em `sitemap.ts`; atualize ao mudar o texto |

## Fora do sitemap

Redirecionamentos (`/events/past`, `/blog/page/1`, rota antiga do clube do
livro) e, por enquanto, a paginação do blog e dos tópicos
(issue #1201).
