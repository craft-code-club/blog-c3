import fs from 'node:fs';
import path from 'node:path';
import { imageSize } from 'image-size';

type OGImage = { url: string; width?: number; height?: number };

/**
 * Defaults de Open Graph do site. O merge de metadata do Next é raso por campo:
 * uma página que declara o próprio `openGraph` descarta por inteiro o do layout,
 * então precisa reespalhar estes campos (`...OG_DEFAULTS`).
 */
export const OG_DEFAULTS = {
  siteName: 'Craft & Code Club',
  locale: 'pt_BR',
  type: 'website',
} as const;

export const DEFAULT_POST_KEYWORDS = [
  'Blog',
  'Artigo',
  'Desenvolvimento de Software',
  'Aprendizado',
  'Comunidade',
  'Algoritmos',
  'Estruturas de Dados',
  'System Design',
  'DDD',
];

export const DEFAULT_EVENT_KEYWORDS = [
  'Eventos',
  'Workshops',
  'Meetups',
  'Comunidade',
  'Desenvolvimento de Software',
  'Algoritmos',
  'Estruturas de Dados',
  'System Design',
  'DDD',
];

export function buildKeywords(specific: string[], defaults: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const rawKeyword of [...specific, ...defaults]) {
    const keyword = rawKeyword.trim();
    if (!keyword) continue;

    const normalized = keyword.toLowerCase();
    if (!seen.has(normalized)) {
      seen.add(normalized);
      result.push(keyword);
    }
  }

  return result;
}

/** Imagem social padrão do site (1200×630), usada quando a página não tem a sua. */
export const DEFAULT_OG_IMAGE = '/og-default.png';

/**
 * Resolve a imagem social de uma página: o primeiro candidato definido
 * (`image` do frontmatter, `banner` de evento...) ou, na falta, a padrão.
 * Caminhos locais são lidos de `public/` para emitir `og:image:width/height`,
 * que fazem o preview aparecer já no primeiro compartilhamento.
 *
 * Como o merge de metadata do Next é raso, toda página com `openGraph` próprio
 * precisa passar por aqui; o layout só cobre as que não declaram o seu.
 */
export function ogImages(...candidates: (string | undefined)[]): OGImage[] {
  const src = candidates.find((candidate) => candidate?.trim()) ?? DEFAULT_OG_IMAGE;
  if (/^https?:\/\//i.test(src)) return [{ url: src }];

  const url = src.startsWith('/') ? src : `/${src}`;
  const { width, height } = imageSize(fs.readFileSync(path.join(process.cwd(), 'public', url)));
  return [{ url, width, height }];
}

/** Tamanho das imagens sociais geradas no build (`src/app/og/[file]`). */
export const OG_SIZE = { width: 1200, height: 630 };

/**
 * Imagem social de um post: o `image` do frontmatter ou, na falta, a gerada no
 * build. A gerada não está em `public/`, então as dimensões são as declaradas.
 */
export function postOgImages(id: string, image?: string): OGImage[] {
  return image?.trim() ? ogImages(image) : [{ url: `/og/${id}.png`, ...OG_SIZE }];
}

/** Resolve o `banner` de um evento (nome de arquivo em `public/events/`) para um caminho de imagem. */
export function eventBannerPath(banner?: string): string | undefined {
  if (!banner) return undefined;
  return /^(https?:\/\/|\/)/.test(banner) ? banner : `/events/${banner}`;
}
