import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { imageSize } from 'image-size';
import { expect, test } from '@playwright/test';
import { eventBannerPath, ogImages } from '../../src/lib/seo';
import { SITE_URL } from '../../src/lib/site';
import {
  DISCORD_PAGE_PATH,
  KEY_ROUTES,
  fetchHtml,
  fetchPage,
  getSitemapPaths,
} from './helpers/site';

const INDEXABLE_ROUTES = [...KEY_ROUTES, DISCORD_PAGE_PATH];

const REDIRECTS_FILE = path.join(process.cwd(), 'public', '_redirects');

const EVENTS_DIR = path.join(process.cwd(), '_content', 'events');

const events = fs.readdirSync(EVENTS_DIR).map((fileName) => {
  const { data } = matter(fs.readFileSync(path.join(EVENTS_DIR, fileName), 'utf8'));
  return { id: fileName.replace(/\.md$/, ''), banner: data.banner as string | undefined, image: data.image as string | undefined };
});

const POSTS_DIR = path.join(process.cwd(), '_content', 'posts');

const posts = fs.readdirSync(POSTS_DIR).map((fileName) => {
  const { data } = matter(fs.readFileSync(path.join(POSTS_DIR, fileName), 'utf8'));
  return { id: fileName.replace(/\.md$/, ''), image: data.image as string | undefined };
});

const POST_ROUTES = posts.map((p) => `/posts/${p.id}`);

const DEFAULT_OG_URL = `${SITE_URL}/og-default.png`;

/** O sufixo que o `title.template` do layout raiz acrescenta, já escapado no HTML. */
const BRAND_SUFFIX = ' | Craft &amp; Code Club';

/**
 * A página 1 de cada listagem existe só para redirecionar: o conteúdo mora na
 * URL canônica sem paginação. No dev server isso é um 307; em produção quem
 * responde é a regra do `_redirects` no Cloudflare, que o dev não aplica.
 */
const PAGINATION_STUBS = [
  { route: '/blog/page/1', destination: '/blog' },
  { route: '/topics/algoritmos/page/1', destination: '/topics/algoritmos' },
  { route: '/events/past', destination: '/events/past/1' },
] as const;

test.describe('indexação', () => {
  test(`${DISCORD_PAGE_PATH} está no sitemap`, async ({ request }) => {
    const paths = await getSitemapPaths(request);
    expect(paths).toContain(DISCORD_PAGE_PATH);
  });

  test('o robots.txt não bloqueia a página de convite', async ({ request }) => {
    const robots = await fetchHtml(request, '/robots.txt');

    const disallows = [...robots.matchAll(/^Disallow:\s*(\S+)\s*$/gim)].map((m) => m[1]);
    const blocking = disallows.filter((rule) => DISCORD_PAGE_PATH.startsWith(rule));

    expect(blocking, `robots.txt bloqueia ${DISCORD_PAGE_PATH}`).toEqual([]);
  });

  test(`${DISCORD_PAGE_PATH} tem metadata pronta para compartilhamento`, async ({ request }) => {
    // A página existe para ser compartilhada, então o card do link importa.
    const html = await fetchHtml(request, DISCORD_PAGE_PATH);

    expect(html).toMatch(/<meta property="og:title"/);
    expect(html).toMatch(/<meta property="og:description"/);
    expect(html).toMatch(/<meta property="og:image"/);
  });

  for (const route of INDEXABLE_ROUTES) {
    test(`${route} é indexável`, async ({ request }) => {
      const html = await fetchHtml(request, route);
      const robotsMeta = html.match(/<meta name="robots" content="([^"]*)"/)?.[1] ?? '';

      expect(robotsMeta, `${route} ganhou um noindex sem querer`).not.toContain('noindex');
    });
  }
});

test.describe('card de compartilhamento dos eventos', () => {
  test('evento com banner usa o banner como imagem do card', async ({ request }) => {
    const event = events.find((e) => e.banner);
    expect(event, 'nenhum evento com banner em _content/events').toBeDefined();

    const html = await fetchHtml(request, `/events/${event!.id}`);
    const ogImage = html.match(/<meta property="og:image" content="([^"]*)"/)?.[1];

    expect(ogImage, `/events/${event!.id} está sem og:image`).toBeDefined();
    expect(decodeURIComponent(new URL(ogImage!).pathname)).toBe(`/events/${event!.banner}`);
    // O card do X não é declarado na página: o Next copia a imagem do Open
    // Graph. Se um upgrade mudar isso, o link volta a sair sem imagem no X.
    expect(html).toContain(`<meta name="twitter:image" content="${ogImage}"/>`);
    expect(html).toContain('<meta name="twitter:card" content="summary_large_image"/>');
    // O `openGraph` da página substitui o do layout por inteiro.
    expect(html).toContain('<meta property="og:site_name" content="Craft &amp; Code Club"/>');
  });

  test('evento sem banner cai na imagem padrão do site', async ({ request }) => {
    const event = events.find((e) => !e.banner && !e.image);
    expect(event, 'nenhum evento sem banner em _content/events').toBeDefined();

    const html = await fetchHtml(request, `/events/${event!.id}`);

    expect(html).toContain(`<meta property="og:image" content="${DEFAULT_OG_URL}"/>`);
    expect(html).toContain('<meta name="twitter:card" content="summary_large_image"/>');
  });
});

test.describe('metadata global', () => {
  for (const route of INDEXABLE_ROUTES) {
    test(`${route} tem canonical autorreferente`, async ({ request }) => {
      // Sem canonical, apex, www e os previews *.pages.dev competem pelo mesmo
      // conteúdo e o Google escolhe sozinho qual indexar.
      const { html, url } = await fetchPage(request, route);
      const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];

      expect(canonical, `${route} está sem canonical`).toBeDefined();
      expect(new URL(canonical!).pathname, `o canonical de ${route} aponta para outra página`).toBe(
        new URL(url).pathname,
      );
      // O Cloudflare serve sem barra final; canônica e sitemap têm de usar a
      // mesma forma, senão viram duas URLs para a mesma página.
      expect(canonical, `o canonical de ${route} tem barra final`).not.toMatch(/[^/]\/$/);
    });
  }

  for (const route of INDEXABLE_ROUTES) {
    test(`${route} tem o sufixo da marca uma única vez no título`, async ({ request }) => {
      // O sufixo vem do `title.template` do layout. Se a página também o
      // concatenar à mão, sai duplicado.
      const { html } = await fetchPage(request, route);
      const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '';
      const occurrences = title.split(BRAND_SUFFIX).length - 1;

      expect(occurrences, `o título de ${route} repete o sufixo da marca: ${title}`).toBeLessThanOrEqual(1);

      if (route !== '/') {
        expect(
          title.endsWith(BRAND_SUFFIX),
          `${route} caiu no título padrão do layout, sem título próprio: ${title}`,
        ).toBe(true);
      }
    });
  }
});

test.describe('stubs de paginação', () => {
  for (const { route, destination } of PAGINATION_STUBS) {
    test(`${route} redireciona para ${destination}`, async ({ request }) => {
      const response = await request.get(route, { maxRedirects: 0 });

      expect(response.status(), `${route} deveria redirecionar`).toBeGreaterThanOrEqual(300);
      expect(response.status()).toBeLessThan(400);
      expect(new URL(response.headers()['location'], 'http://localhost').pathname).toBe(destination);
    });
  }

  test('os stubs têm 301 declarado no _redirects', () => {
    // O dev server ignora o `_redirects`, então em produção é essa regra que
    // impede o Cloudflare de servir o HTML vazio do stub com 200.
    const rules = fs
      .readFileSync(REDIRECTS_FILE, 'utf8')
      .split('\n')
      .filter((line) => line.trim() && !line.trim().startsWith('#'))
      .map((line) => line.trim().split(/\s+/));

    const expected = [
      ['/blog/page/1', '/blog'],
      ['/events/past', '/events/past/1'],
      ['/topics/:topic/page/1', '/topics/:topic'],
    ];

    for (const [source, destination] of expected) {
      const rule = rules.find(([ruleSource]) => ruleSource === source);

      expect(rule, `sem regra de redirect para ${source}`).toBeDefined();
      expect(rule?.[1], `${source} deveria apontar para ${destination}`).toBe(destination);
      expect(rule?.[2], `${source} precisa ser 301, não ${rule?.[2]}`).toBe('301');
    }
  });
});

test.describe('imagem social (og:image)', () => {
  test('a imagem padrão tem 1200×630 e até 300 KB', () => {
    const file = path.join(process.cwd(), 'public', 'og-default.png');

    expect(fs.statSync(file).size).toBeLessThanOrEqual(300 * 1024);
    expect(imageSize(fs.readFileSync(file))).toMatchObject({ width: 1200, height: 630 });
  });

  for (const route of ['/', '/blog', '/about', '/events', '/join', '/apoiar', ...POST_ROUTES.slice(0, 1)]) {
    test(`${route} emite og:image com dimensões e card grande`, async ({ request }) => {
      const html = await fetchHtml(request, route);

      expect(html).toMatch(/<meta property="og:image" content="https?:\/\/[^"]+"/);
      expect(html).toMatch(/<meta property="og:image:width" content="\d+"/);
      expect(html).toMatch(/<meta property="og:image:height" content="\d+"/);
      expect(html).toContain('<meta name="twitter:card" content="summary_large_image"/>');
    });
  }

  test('post sem `image` usa a imagem gerada, também no JSON-LD', async ({ request }) => {
    const withoutImage = posts.find((p) => !p.image)!;
    const html = await fetchHtml(request, `/posts/${withoutImage.id}`);
    const url = `${SITE_URL}/og/${withoutImage.id}.png`;

    expect(html).toContain(`<meta property="og:image" content="${url}"/>`);
    expect(html).toContain(`"image":"${url}"`);
  });

  test('cada post sem `image` tem um PNG 1200×630 até 300 KB', async ({ request }) => {
    test.setTimeout(120_000);

    for (const { id } of posts.filter((p) => !p.image)) {
      const response = await request.get(`/og/${id}.png`);
      expect(response.status(), id).toBe(200);
      const body = await response.body();

      expect(imageSize(body), id).toMatchObject({ type: 'png', width: 1200, height: 630 });
      expect(body.length, `${id}: ${body.length} bytes`).toBeLessThanOrEqual(300 * 1024);
    }
  });

  test('nenhum banner de evento passa de 300 KB (limite do WhatsApp)', () => {
    const banners = path.join(process.cwd(), 'public', 'events');
    const heavy = fs.readdirSync(banners).filter((file) => fs.statSync(path.join(banners, file)).size > 300 * 1024);

    expect(heavy).toEqual([]);
  });

  test('post com `image` no frontmatter usa o override', async ({ request }) => {
    const withImage = posts.find((p) => p.image);
    // Enquanto nenhum post adota o campo, este teste aparece como skipped em
    // vez de passar sem asserção. O contrato do override é coberto, sem depender
    // de conteúdo editorial, pelos testes de `ogImages` abaixo.
    test.skip(!withImage, 'nenhum post usa `image` no frontmatter ainda');

    const html = await fetchHtml(request, `/posts/${withImage!.id}`);
    // O HTML escapa `&` em `&amp;`; `image` pode ser URL externa ou caminho com
    // ou sem barra inicial, que a metadata resolve contra o `SITE_URL`.
    const ogImage = html.match(/<meta property="og:image" content="([^"]*)"/)![1].replaceAll('&amp;', '&');
    const image = withImage!.image!;
    const expected = /^https?:\/\//i.test(image) ? image : new URL(image.startsWith('/') ? image : `/${image}`, SITE_URL).toString();

    expect(ogImage).toBe(expected);
  });
});

test.describe('ogImages (cadeia de resolução)', () => {
  test('o primeiro candidato definido vence e leva as dimensões do arquivo', () => {
    const [image] = ogImages('/events/book-club-ddia.png', '/og-default.png');

    expect(image).toEqual({ url: '/events/book-club-ddia.png', width: 1280, height: 720 });
  });

  test('candidatos vazios ou ausentes caem na imagem padrão', () => {
    for (const candidates of [[], [undefined], ['', '  '], [undefined, undefined]]) {
      expect(ogImages(...candidates)).toEqual([{ url: '/og-default.png', width: 1200, height: 630 }]);
    }
  });

  test('o override do frontmatter vence o banner do evento', () => {
    const [image] = ogImages('/events/dsa-a-star.png', eventBannerPath('book-club-ddia.png'));

    expect(image.url).toBe('/events/dsa-a-star.png');
  });

  test('URL externa passa sem tentar ler o arquivo', () => {
    expect(ogImages('https://example.com/card.png')).toEqual([{ url: 'https://example.com/card.png' }]);
  });

  test('eventBannerPath resolve nome relativo, caminho e URL', () => {
    expect(eventBannerPath(undefined)).toBeUndefined();
    expect(eventBannerPath('dsa-a-star.png')).toBe('/events/dsa-a-star.png');
    expect(eventBannerPath('/assets/x.png')).toBe('/assets/x.png');
    expect(eventBannerPath('https://example.com/x.png')).toBe('https://example.com/x.png');
  });
});

test.describe('página 404', () => {
  test('não herda o `index, follow` do layout nem o canonical', async ({ request }) => {
    // O layout raiz declara `index, follow` para o site inteiro. A 404 precisa
    // sobrescrever isso: o noindex que o Next injeta sozinho convive com a
    // diretiva herdada, e as duas saem se contradizendo no mesmo HTML.
    const response = await request.get('/rota-que-nao-existe-9f3a', { maxRedirects: 0 });

    expect(response.status()).toBe(404);

    const html = await response.text();
    const directives = [...html.matchAll(/<meta name="robots" content="([^"]*)"/g)].map((m) => m[1]);

    expect(directives.length, 'a 404 está sem meta robots').toBeGreaterThan(0);
    for (const directive of directives) {
      expect(directive, `a 404 saiu com "${directive}"`).toContain('noindex');
    }

    // Sem o `canonical: null`, a 404 herda o canonical do layout e aponta para
    // o pathname interno /_not-found.
    expect(html, 'a 404 não pode declarar canonical').not.toMatch(/<link rel="canonical"/);
  });
});
