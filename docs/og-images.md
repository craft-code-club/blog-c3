# Imagens sociais (og:image)

A imagem que aparece quando um link é partilhado.

| Página | Ordem de escolha |
| --- | --- |
| Post | `image` do frontmatter, senão a imagem gerada no build |
| Evento | `image`, senão `banner`, senão a imagem padrão |
| Outras | a imagem padrão (`public/og-default.png`) |

## Imagem gerada

`src/app/og/[file]/route.tsx` cria `/og/<slug>.png` (1200×630) para cada post,
com o título, os tópicos e a marca. É gerada no build: não há ficheiros para
commitar.

## Imagem própria

Campo opcional `image`, com um caminho em `public/` ou um URL:

```yaml
image: '/posts/o-meu-post/capa.png'
```

PNG ou JPEG até 300 KB (acima disso o WhatsApp não mostra), cerca de 1200×630.
Um teste e2e impede banners de evento acima desse peso.
