#!/usr/bin/env node
/**
 * IndexNow submission (SEO-P1-07)
 *
 * Usage:
 *   node scripts/indexnow.mjs [--dry-run]
 *
 * Submits to api.indexnow.org the URLs that are new or removed (sitemap of the
 * build, out/sitemap.xml, vs the live one, live-sitemap.xml) plus the posts and
 * events whose markdown changed in this deploy (changed-content.txt, a
 * `git diff --name-only` list: the sitemap lastmod is the publish date, so it
 * cannot tell an edit). Never fails the pipeline: problems are only warnings.
 *
 * Env: SITE_URL (default https://craftcodeclub.io), INDEXNOW_KEY (default: the
 * hex-named .txt file in public/), NEW_SITEMAP, LIVE_SITEMAP, CHANGED_CONTENT (paths).
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const dryRun = process.argv.includes('--dry-run');
const siteUrl = (process.env.SITE_URL || 'https://craftcodeclub.io').replace(/\/$/, '');
const newSitemapPath = process.env.NEW_SITEMAP || 'out/sitemap.xml';
const liveSitemapPath = process.env.LIVE_SITEMAP || 'live-sitemap.xml';
const changedContentPath = process.env.CHANGED_CONTENT || 'changed-content.txt';

function warn(message) {
  console.log(`::warning::IndexNow: ${message}`);
}

function parseSitemap(path) {
  if (!existsSync(path)) return new Map();
  const xml = readFileSync(path, 'utf8');
  const entries = new Map();
  for (const [, block] of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = block.match(/<loc>([^<]+)<\/loc>/)?.[1]?.trim();
    const lastmod = block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1]?.trim() ?? '';
    if (loc) entries.set(loc, lastmod);
  }
  return entries;
}

function findKey() {
  if (process.env.INDEXNOW_KEY) return process.env.INDEXNOW_KEY;
  const files = readdirSync('public').filter((f) => /^[a-f0-9]{8,128}\.txt$/i.test(f));
  return files.length === 1 ? files[0].replace(/\.txt$/, '') : null;
}

const next = parseSitemap(newSitemapPath);
const live = parseSitemap(liveSitemapPath);
if (next.size === 0) {
  warn(`${newSitemapPath} not found or empty, nothing to submit`);
  process.exit(0);
}

const urlList = [...next.keys()].filter((loc) => !live.has(loc));

// Edited posts/events (_content/posts/<id>.md -> /posts/<id>)
if (existsSync(changedContentPath)) {
  for (const file of readFileSync(changedContentPath, 'utf8').split(/\r?\n/)) {
    const m = file.trim().match(/^_content\/(posts|events)\/(.+)\.md$/);
    const loc = m && `${siteUrl}/${m[1]}/${m[2]}`;
    if (loc && next.has(loc) && !urlList.includes(loc)) urlList.push(loc);
  }
}

// URLs removed in this deploy: tell the engines so they drop them.
for (const loc of live.keys()) if (!next.has(loc)) urlList.push(loc);

if (urlList.length === 0) {
  console.log('IndexNow: no new or changed URLs');
  process.exit(0);
}

const key = findKey();
if (!key) {
  warn('key not found (expected one hex-named .txt file in public/)');
  process.exit(0);
}

const payload = {
  host: new URL(siteUrl).hostname,
  key,
  keyLocation: `${siteUrl}/${key}.txt`,
  urlList,
};

console.log(`IndexNow: ${urlList.length} URL(s)\n${urlList.join('\n')}`);
if (dryRun) {
  console.log(JSON.stringify(payload, null, 2));
  process.exit(0);
}

try {
  const res = await fetch('https://api.indexnow.org/IndexNow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  });
  if (res.status === 200 || res.status === 202) {
    console.log(`IndexNow: accepted (HTTP ${res.status})`);
  } else {
    warn(`unexpected HTTP ${res.status}: ${await res.text()}`);
  }
} catch (error) {
  warn(`request failed: ${error.message}`);
}
