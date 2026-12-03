# Baseline SEO — 2026-11

Capturar antes de mergear os restantes P0 (ver `seo-plan.md` secção 9).

## Verificações operacionais (SEO-P0-06, #829)

| Item | Estado | Notas |
| --- | --- | --- |
| Google Search Console verificado | [ ] | Dono do domínio |
| Bing Webmaster Tools (import do GSC + sitemap) | [ ] | |
| AI crawlers (Cloudflare → Security → Bots / AI Crawl Control) | [ ] | Sonda 2026-11-29: GPTBot, OAI-SearchBot, PerplexityBot, ClaudeBot → HTTP 200 em `craftcodeclub.io` |
| `site:blog-c3.pages.dev` indexado? | [ ] | `blog-c3.pages.dev` responde 200 sem `X-Robots-Tag` (correção em SEO-P1-02) |
| `www.craftcodeclub.io` | [ ] | Responde 200 sem redirect para o apex (SEO-P1-02) |
| 404s / backlinks v1 no GSC | [ ] | Sondagem manual: `/posts`, `/tags`, `/categories`, `/feed`, `/rss.xml`, `/feed.xml`, `/book-club` → 404 |

## Baseline de métricas

- [ ] CSV GSC consultas e páginas (3 e 16 meses) + cobertura
- [ ] `site:craftcodeclub.io` (nº de páginas indexadas)
- [ ] PageSpeed Insights: home, post, listagem, evento, tópico
- [ ] Backlinks atuais e aspeto da SERP
