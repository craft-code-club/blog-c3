---
name: seo-check
description: Validação de SEO obrigatória antes de publicar ou alterar um post, um evento ou uma página do blog. Combina uma checklist por tipo de conteúdo com a verificação da página renderizada no Chrome DevTools. Use sempre que criar, editar ou revisar `_content/posts`, `_content/events` ou uma rota em `src/app`, e quando pedirem para checar SEO, título, description, headings, alt text, links internos, canonical ou og:image, mesmo sem citar a skill.
---

# seo-check

Rode antes de publicar conteúdo **novo ou alterado**. Falhas em conteúdo
antigo que você não tocou: liste, não corrija.

Esta checklist também serve para quem não usa agentes: siga o tipo de conteúdo
e a [verificação no navegador](#verificação-no-chrome-devtools).

## Como trabalhar

1. Identifique o tipo: post, evento ou página.
2. Aplique a checklist do tipo ao arquivo-fonte.
3. Verifique a página renderizada no Chrome DevTools.
4. Reporte em **Obrigatório** e **Sugestões**, cada item com a evidência (o
   valor atual) e o texto proposto. Não altere o conteúdo sem perguntar.

## Post (`_content/posts/<slug>.md`)

Obrigatório:

- `title` com 30 a 65 caracteres, sem contar o sufixo ` | Craft & Code Club`,
  com a palavra-chave perto do início.
- `description` com 120 a 165 caracteres.
- `authors` com pelo menos um autor.
- Headings a partir de `##` (o `#` é o título da página), sem saltar níveis.
- Toda imagem com alt text que descreve o que ela mostra.

Sugestões:

- 1 a 2 links internos (outro post, evento ou tópico).
- `image` própria: cerca de 1200×630, PNG ou JPEG até 300 KB, em `public/`.
  Sem ela, entra a imagem padrão do site.
- Slug descritivo. Não renomeie um post publicado sem um 301 em
  `public/_redirects`.

## Evento (`_content/events/<slug>.md`)

Formato e campos: [`docs/events.md`](../../../docs/events.md). Rode primeiro o
lint, que cobre slug, campos, datas, horário e links:

```bash
node .claude/skills/events-creator/scripts/lint-event.mjs _content/events/<slug>.md
```

Obrigatório, além do lint sem erros:

- `banner` e `image`, quando declarados, existem em `public/`.
- Os **primeiros 155** caracteres da `description` fazem sentido sozinhos e
  citam a palavra-chave: é o que o Google mostra.

Sugestões:

- `description` de cerca de 350 a 400 caracteres (padrão do `events-creator`).

Os limites de título e description de posts não valem para eventos.

## Página (`src/app/**/page.tsx`)

Obrigatório:

- `metadata` com `title` próprio (sem a marca, o layout acrescenta) e
  `description` própria, de 120 a 165 caracteres.
- Um único `h1`.
- Canonical autorreferente (herdado do layout; não sobrescreva sem motivo).
- Quem declara `openGraph` espalha `OG_DEFAULTS` e usa `ogImages()`
  (`src/lib/seo.ts`), porque o merge do Next é raso.
- A rota está em `src/app/sitemap.ts`, salvo redirecionamento ou `noindex`.

## Verificação no Chrome DevTools

**À mão:** abra o DevTools do navegador (F12), rode o script abaixo no Console
como `await (<script>)()` e depois a aba Lighthouse (SEO e Accessibility,
mobile). Para o agente, as ferramentas vêm do plugin `chrome-devtools-mcp`.

Com `npm run dev` no ar, abra a página (`new_page` ou `navigate_page`) e rode
`evaluate_script` com:

```js
async () => {
  const q = (selector) => document.querySelector(selector);
  const route = location.pathname;
  const isPost = route.startsWith('/posts/');
  const title = document.title.replace(/ \| Craft & Code Club$/, '');
  const description = q('meta[name="description"]')?.content ?? '';
  const canonical = q('link[rel="canonical"]')?.href;
  const headings = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')];
  const levels = [...document.querySelectorAll('.prose :is(h1,h2,h3,h4,h5,h6)')]
    .map((h) => Number(h.tagName[1]));

  // O og:image aponta para produção; a imagem nova só existe no servidor local.
  let image = null;
  const og = q('meta[property="og:image"]')?.content;
  if (og) {
    const response = await fetch(new URL(og).pathname);
    if (response.ok) {
      const blob = await response.blob();
      const bitmap = await createImageBitmap(blob);
      image = { path: new URL(og).pathname, size: `${bitmap.width}x${bitmap.height}`, kb: Math.round(blob.size / 1024) };
    }
  }

  const facts = {
    title, titleLength: [...title].length,
    descriptionLength: [...description].length,
    first155: [...description].slice(0, 155).join(''),
    canonical,
    h1: headings.filter((h) => h.tagName === 'H1').map((h) => h.textContent.trim()),
    imagesWithoutAlt: [...document.querySelectorAll('main img:not([alt]), .prose img[alt=""]')].map((i) => i.src),
    internalLinks: [...document.querySelectorAll('.prose a[href^="/"], .prose a[href^="https://craftcodeclub.io"]')].map((a) => a.getAttribute('href')),
    robots: q('meta[name="robots"]')?.content,
    image,
    jsonLd: [...document.querySelectorAll('script[type="application/ld+json"]')].flatMap((s) => { const data = JSON.parse(s.textContent); return [data].flat().flatMap((d) => d['@graph'] ?? [d]).map((node) => node['@type']); }),
  };

  const falhas = [];
  if (facts.h1.length !== 1) falhas.push(`h1: ${facts.h1.length}`);
  if (!canonical || new URL(canonical).pathname !== route) falhas.push(`canonical: ${canonical}`);
  if (!description) falhas.push('sem description');
  if (!image) falhas.push(`og:image não carrega: ${og}`);
  if (facts.imagesWithoutAlt.length) falhas.push('imagem sem alt');
  if (levels.some((level, i) => level - (levels[i - 1] ?? 1) > 1)) falhas.push(`headings saltam nível: ${levels}`);
  if (!route.startsWith('/events/')) {
    if (facts.descriptionLength < 120 || facts.descriptionLength > 165) falhas.push(`description: ${facts.descriptionLength}`);
    if (isPost && (facts.titleLength < 30 || facts.titleLength > 65)) falhas.push(`title: ${facts.titleLength}`);
  }
  return { falhas, ...facts };
}
```

Depois rode `lighthouse_audit` (modo `navigation`, `device: "mobile"`) e
reporte as auditorias de SEO e de acessibilidade que falharem (não mede
performance).

Autor, links internos e os limites do evento se conferem na checklist: o script
não decide por eles. Sem o Chrome DevTools, diga no relatório que a página
renderizada não foi verificada.

## Manutenção

Cada item entregue do [`seo-plan.md`](../../../seo-plan.md) atualiza esta skill
para validar o novo estado do repositório (`SEO-P2-06`).
