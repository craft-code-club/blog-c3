import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { expect, test, type APIRequestContext } from '@playwright/test';
import { getTodayInSaoPaulo, isEventPast, resolveLastmod } from '../../src/lib/date';
import { fetchHtml } from './helpers/site';

const load = (folder: string) =>
  fs.readdirSync(path.join(process.cwd(), '_content', folder)).map((file) => ({
    id: file.replace(/\.md$/, ''),
    data: matter(fs.readFileSync(path.join(process.cwd(), '_content', folder, file), 'utf8')).data,
  }));

/** Caminho → lastmod (ou `undefined`) de cada `<url>` do sitemap. */
async function readSitemap(request: APIRequestContext) {
  const xml = await fetchHtml(request, '/sitemap.xml');
  const entries = new Map(
    [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, block]) => [
      new URL(block.match(/<loc>([^<]+)<\/loc>/)![1]).pathname,
      block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1],
    ]),
  );
  return { xml, entries };
}

test.describe('sitemap', () => {
  test('não declara changefreq, priority nem datas futuras', async ({ request }) => {
    const { xml, entries } = await readSitemap(request);

    expect(xml).not.toMatch(/<(changefreq|priority)>/);
    const today = getTodayInSaoPaulo();
    for (const [route, lastmod] of entries) {
      if (lastmod) expect(lastmod <= today, `${route}: ${lastmod}`).toBe(true);
    }
  });

  test('cobre o código de conduta e a paginação de eventos anteriores', async ({ request }) => {
    const { entries } = await readSitemap(request);
    const past = load('events').filter(({ data }) => isEventPast(data.date, data.time));

    expect([...entries.keys()]).toContain('/codigo-conduta');
    for (let page = 1; page <= Math.ceil(past.length / 20); page++) {
      expect([...entries.keys()]).toContain(`/events/past/${page}`);
    }
    expect([...entries.keys()]).not.toContain('/events/past');
  });

  test('posts usam o `lastmod` do frontmatter ou a data de publicação', async ({ request }) => {
    const { entries } = await readSitemap(request);

    for (const { id, data } of load('posts')) {
      expect(entries.get(`/posts/${id}`), id).toBe(data.lastmod ?? data.date);
    }
    expect(entries.get('/posts/dsa-mst')).toBe('2025-05-17');
  });

  test('o `dateModified` dos dados estruturados usa o `lastmod`', async ({ request }) => {
    const html = await fetchHtml(request, '/posts/dsa-mst');
    expect(html).toContain('"dateModified":"2025-05-17"');
  });

  test('só eventos já realizados têm lastmod', async ({ request }) => {
    const { entries } = await readSitemap(request);

    for (const { id, data } of load('events')) {
      const expected = isEventPast(data.date, data.time) ? data.date : undefined;
      expect(entries.get(`/events/${id}`), id).toBe(expected);
    }
  });

  test('`lastmod` inválido, futuro ou anterior à publicação quebra o build', () => {
    expect(resolveLastmod('p', '2025-01-10', undefined)).toBe('2025-01-10');
    expect(resolveLastmod('p', '2025-01-10', '2025-02-01')).toBe('2025-02-01');
    expect(resolveLastmod('p', '2025-01-10', new Date('2025-02-01'))).toBe('2025-02-01');
    for (const bad of ['01/02/2025', '2025-02-30', '2025-01-09', '2999-01-01']) {
      expect(() => resolveLastmod('p', '2025-01-10', bad), bad).toThrow('lastmod');
    }
  });
});
