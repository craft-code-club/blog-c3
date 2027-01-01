#!/usr/bin/env node
// Lint for an event in _content/events/<slug>.md (no dependencies).
//
// Usage: node lint-event.mjs <file.md> [--json] [--allow=code1,code2]
//   --allow  warnings the user already accepted (not reported).
// Exit code 1 when there are errors; warnings never block.

import fs from 'node:fs';
import path from 'node:path';

const SUPPORTED = [
  'title', 'description', 'date', 'time', 'location', 'type',
  'isLive', 'openSession', 'youtubeTitle',
  'banner', 'image', 'registrationLink', 'recordingLink', 'postLink', 'excalidrawLink',
  'speakers', 'tags',
];
const REQUIRED = ['title', 'description', 'date', 'time', 'location', 'type'];
// Fields a future event does not have yet; never reported as "missing".
const NOT_YET = new Set(['recordingLink', 'postLink', 'excalidrawLink', 'speakers']);
// Fields whose value is usually constant within a family.
const CONSTANT = ['time', 'location', 'type', 'banner', 'registrationLink', 'isLive', 'openSession', 'tags'];
const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const RECENT_PEERS = 6;

// ---------- minimal parser for the YAML subset used in events ----------

// Malformed syntax is reported through `fail` instead of being turned into a
// valid-looking value: production parses the same file with gray-matter and a
// YAML error there breaks the build.
function scalar(raw, fail = () => {}) {
  let v = raw.trim();
  if (v.startsWith('"')) {
    const m = v.match(/^"((?:[^"\\]|\\.)*)"\s*(?:#.*)?$/);
    if (!m) { fail(`unterminated or malformed double-quoted string: ${v.slice(0, 60)}`); return v.slice(1); }
    return m[1].replace(/\\(.)/g, '$1');
  }
  if (v.startsWith("'")) {
    const m = v.match(/^'((?:[^']|'')*)'\s*(?:#.*)?$/);
    if (!m) { fail(`unterminated or malformed single-quoted string: ${v.slice(0, 60)}`); return v.slice(1); }
    return m[1].replace(/''/g, "'");
  }
  v = v.replace(/\s+#.*$/, '');
  if (/^[\[{&*!|>%@`]/.test(v) || /:(\s|$)/.test(v)) fail(`unsupported or invalid unquoted value (quote it): ${v}`);
  if (v === 'true') return true;
  if (v === 'false') return false;
  return v;
}

/** http(s) URL that `new URL` accepts, like the zod check in src/lib/events.ts. */
function isHttpUrl(v) {
  try {
    const u = new URL(v);
    return (u.protocol === 'http:' || u.protocol === 'https:') && u.hostname !== '';
  } catch {
    return false;
  }
}

export function splitFile(text) {
  const m = text.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  return m ? { fm: m[1], body: m[2] } : null;
}

/** Parses the frontmatter subset; syntax problems are pushed to `errors` as strings. */
export function parseFrontmatter(fm, errors = []) {
  const data = {};
  const lines = fm.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const at = (msg) => errors.push(`line ${i + 1}: ${msg}`);
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const m = line.match(/^([A-Za-z][A-Za-z0-9_]*):\s*(.*)$/);
    if (!m) { at(`unsupported or malformed syntax: ${line.trim()}`); continue; }
    const [, key, rest] = m;
    if (rest.trim() !== '' && !rest.trim().startsWith('#')) {
      // A quoted string may continue on the next lines (YAML folds the line breaks into spaces).
      let text = rest.trim();
      const quote = text[0];
      const closed = (t) => (quote === '"' ? /^"((?:[^"\\]|\\.)*)"\s*(?:#.*)?$/ : /^'((?:[^']|'')*)'\s*(?:#.*)?$/).test(t);
      if ((quote === '"' || quote === "'") && !closed(text)) {
        let j = i;
        while (j + 1 < lines.length && !closed(text)) text += ` ${lines[++j].trim()}`;
        if (closed(text)) i = j;
      }
      data[key] = scalar(text, at);
      continue;
    }
    const items = [];
    while (i + 1 < lines.length && /^\s+(-|\S)/.test(lines[i + 1])) {
      const item = lines[++i];
      const atItem = (msg) => errors.push(`line ${i + 1}: ${msg}`);
      const li = item.match(/^\s+-\s*(.*)$/);
      if (li) {
        const kv = li[1].match(/^([A-Za-z]+):\s*(.*)$/);
        items.push(kv ? { [kv[1]]: scalar(kv[2], atItem) } : scalar(li[1], atItem));
      } else {
        const kv = item.trim().match(/^([A-Za-z]+):\s*(.*)$/);
        const last = items[items.length - 1];
        if (kv && last && typeof last === 'object') last[kv[1]] = scalar(kv[2], atItem);
        else atItem(`unsupported or malformed syntax: ${item.trim()}`);
      }
    }
    data[key] = items;
  }
  return data;
}

// ---------- families ----------

/** Cuts the slug before the first numeric/part/parte segment. */
function stem(slug) {
  const segs = slug.split('-');
  const cut = segs.findIndex((s, i) => i > 0 && /^(\d+|parte?\d*)$/.test(s));
  return cut === -1 ? segs : segs.slice(0, cut);
}

/** Longest segment prefix (before number/part) that at least 70% of the slugs share. */
function commonPrefix(slugs) {
  const stems = slugs.map(stem);
  let best = null;
  for (let k = Math.max(...stems.map((s) => s.length)); k >= 1; k--) {
    const counts = new Map();
    for (const s of stems) if (s.length >= k) counts.set(s.slice(0, k).join('-'), (counts.get(s.slice(0, k).join('-')) ?? 0) + 1);
    const [prefix, count] = [...counts.entries()].sort((a, b) => b[1] - a[1])[0] ?? [];
    if (prefix && count / slugs.length >= 0.7) { best = prefix; break; }
  }
  return best;
}

/** Family prefix inferred from existing slugs (e.g. book-club-ddia-chapter-7-part1 -> book-club-ddia-chapter). */
export function familyOf(slug, allSlugs) {
  const segs = stem(slug);
  const others = allSlugs.filter((s) => s !== slug);
  for (let k = segs.length; k >= 1; k--) {
    const prefix = segs.slice(0, k).join('-');
    const peers = others.filter((s) => s.startsWith(`${prefix}-`)).length;
    if (peers >= (k === 1 ? 2 : 1)) return prefix;
  }
  return null;
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const titlePrefix = (t) => (typeof t === 'string' && t.includes(':') ? t.split(':')[0].trim() : null);

// ---------- lint ----------

export function lintEvent(file, { allow = [] } = {}) {
  const issues = [];
  const add = (level, code, message, fix) => issues.push({ level, code, message, ...(fix && { fix }) });

  const abs = path.resolve(file);
  const dir = path.dirname(abs);
  const slug = path.basename(abs, '.md');

  if (!abs.endsWith('.md') || path.basename(dir) !== 'events' || path.basename(path.dirname(dir)) !== '_content') {
    add('error', 'location', `The event must live in _content/events/<slug>.md (got: ${file}).`);
  }
  if (!SLUG_RE.test(slug)) {
    add('error', 'slug', `Filename "${slug}" is not url-friendly: use only lowercase letters, digits and hyphens, with no accents, spaces, "_" or repeated/leading/trailing hyphens.`,
      slug.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''));
  }

  const parts = splitFile(fs.readFileSync(abs, 'utf8'));
  if (!parts) {
    add('error', 'frontmatter', 'Frontmatter missing: the file must start with --- and close it with ---.');
    return { slug, family: null, issues: finish(issues, allow) };
  }
  const yamlErrors = [];
  const data = parseFrontmatter(parts.fm, yamlErrors);
  const body = parts.body.trim();
  for (const e of yamlErrors) add('error', 'yaml-syntax', `Invalid frontmatter YAML (it would break the build): ${e}.`);

  // fields
  if ('sessionLink' in data) {
    add('error', 'session-link', 'Do not put sessionLink in an event file: the repository is public and the frontmatter is copied into /api/events/future, so the room URL would be exposed. Share the room link in the community on the day of the event instead.');
  }
  for (const f of REQUIRED) if (!(f in data)) add('error', `missing-${f}`, `Required field missing: ${f}.`);
  for (const [k, v] of Object.entries(data)) {
    if (!SUPPORTED.includes(k) && k !== 'sessionLink') add('error', `unknown-${k}`, `Unknown field: ${k}.`);
    if (v === '' || (Array.isArray(v) && v.length === 0)) {
      add('error', `empty-${k}`, `${k} is empty: if there is no value, the field must not appear in the file.`);
    }
  }
  for (const k of ['isLive', 'openSession']) {
    if (k in data && typeof data[k] !== 'boolean') add('error', `type-${k}`, `${k} must be true or false (no quotes).`);
  }
  for (const k of ['title', 'description', 'date', 'time', 'location', 'type', 'banner', 'image', 'youtubeTitle']) {
    if (k in data && data[k] !== '' && typeof data[k] !== 'string') add('error', `type-${k}`, `${k} must be quoted text.`);
  }

  // data e hora
  if (typeof data.date === 'string' && data.date !== '') {
    const d = new Date(`${data.date}T00:00:00Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date) || Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== data.date) {
      add('error', 'date-format', `date must be a real date as YYYY-MM-DD (got: ${data.date}).`);
    }
  }
  if (typeof data.time === 'string' && data.time !== '') {
    const m = data.time.match(/^([01]\d|2[0-3]):([0-5]\d)-([01]\d|2[0-3]):([0-5]\d)$/);
    if (!m) add('error', 'time-format', `time must be HH:MM-HH:MM (got: ${data.time}).`);
    else if (`${m[3]}${m[4]}` <= `${m[1]}${m[2]}`) add('error', 'time-order', 'The end time must be after the start time.');
  }

  // links
  for (const k of ['registrationLink', 'recordingLink', 'postLink', 'excalidrawLink']) {
    if (!(k in data)) continue;
    const v = data[k];
    if (typeof v !== 'string') {
      add('error', `link-${k}`, `${k} must be a quoted URL string (got: ${JSON.stringify(v)}).`);
      continue;
    }
    if (v === '') continue; // already reported as empty
    if (k === 'registrationLink' && v.includes('{{')) {
      if (v !== '{{discord-link}}') add('error', 'discord-token', `registrationLink has an invalid token: use exactly "{{discord-link}}".`);
    } else if (!isHttpUrl(v)) {
      add('error', `link-${k}`, `${k} must be a valid http(s) URL (got: ${v}).`);
    }
  }

  // speakers e tags
  if (Array.isArray(data.speakers)) {
    data.speakers.forEach((s, i) => {
      if (typeof s === 'string') {
        if (!s.trim()) add('error', 'speakers', `speakers[${i}] is an empty name (it breaks the build).`);
        return;
      }
      if (!s || typeof s.name !== 'string' || !s.name.trim()) add('error', 'speakers', `speakers[${i}] needs a non-empty name.`);
      else if (s.link !== undefined && (typeof s.link !== 'string' || !isHttpUrl(s.link))) add('error', 'speakers', `speakers[${i}].link must be a valid http(s) URL (it breaks the build).`);
    });
  } else if ('speakers' in data && data.speakers !== '') {
    add('error', 'speakers', 'speakers must be a list.');
  }
  if ('tags' in data && (!Array.isArray(data.tags) || data.tags.some((t) => typeof t !== 'string'))) {
    add('error', 'tags', 'tags must be a list of strings.');
  }

  // corpo
  if (/^#\s/m.test(body)) add('error', 'body-h1', 'The body must not use "#": the title is already the page h1.');
  if (/<!--/.test(body)) add('error', 'body-html-comment', 'An HTML comment in the body leaves the page blank; use [//]: # (note).');
  if (/\b(na próxima (segunda|terça|quarta|quinta|sexta|sábado|domingo)|amanhã|hoje à noite)\b/i.test(body)) {
    add('warning', 'body-relative-date', 'The body has relative dates; they go stale. Use the event date.');
  }

  // avisos de forma
  if (typeof data.title === 'string' && data.title.length > 60) add('warning', 'title-length', `title has ${data.title.length} characters (target: up to ~60).`);
  if (typeof data.description === 'string') {
    const n = data.description.length;
    if (n > 400) add('warning', 'description-length', `description has ${n} characters (target: ~350 to 400).`);
    else if (n > 0 && n < 100) add('warning', 'description-short', `description has only ${n} characters (target: ~350 to 400).`);
  }
  if (typeof data.banner === 'string' && data.banner) {
    const root = findRoot(abs);
    if (root && !fs.existsSync(path.join(root, 'public', 'events', data.banner))) {
      add('warning', 'banner-missing', `public/events/${data.banner} does not exist.`);
    }
  }

  // family
  const root = findRoot(abs);
  let family = null;
  if (root) {
    const evDir = path.join(root, '_content', 'events');
    const all = fs.readdirSync(evDir).filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3));
    const allSlugs = all.includes(slug) ? all : [...all, slug];
    family = familyOf(slug, allSlugs);
    compareFamily({ slug, data, body, family, evDir, all, add });
  }

  return { slug, family, issues: finish(issues, allow) };
}

function compareFamily({ slug, data, body, family, evDir, all, add }) {
  if (!family) return;
  const peerSlugs = all.filter((s) => s !== slug && (s === family || s.startsWith(`${family}-`)));
  if (peerSlugs.length === 0) return;

  // Filename convention inferred from the family: the longest prefix most peers share.
  // Needs 2+ peers to mean anything. Always a dismissible warning: the family is inferred from
  // the filename itself, so a filename that starts a brand-new series (e.g. book-club-clean-code-...)
  // looks like a mismatch of a broader family and must stay possible with --allow=family-slug.
  const convention = peerSlugs.length >= 2 ? commonPrefix(peerSlugs) : null;
  if (convention && slug !== convention && !slug.startsWith(`${convention}-`)) {
    add('warning', 'family-slug', `Most events in family "${family}" start with "${convention}-" (e.g. ${peerSlugs.find((s) => s.startsWith(`${convention}-`))}); this filename does not. If this is a new series, accept it with --allow=family-slug.`, `${convention}-<...>`);
  }

  const peers = peerSlugs.map((s) => {
    const p = splitFile(fs.readFileSync(path.join(evDir, `${s}.md`), 'utf8'));
    return { slug: s, data: p ? parseFrontmatter(p.fm) : {}, body: p ? p.body.trim() : '' };
  }).sort((a, b) => String(b.data.date).localeCompare(String(a.data.date))).slice(0, RECENT_PEERS);
  const n = peers.length;
  const ctx = `family "${family}" (${n} most recent event(s))`;

  if (slug.includes('-parte') !== peerSlugs.some((s) => s.includes('-parte')) && /-parte?\d/.test(slug)) {
    add('warning', 'family-part-naming', `The ${ctx} names parts differently (-part<N> vs -parte<N>).`);
  }
  for (const f of SUPPORTED) {
    if (NOT_YET.has(f)) continue;
    const have = peers.filter((p) => f in p.data).length;
    if (!(f in data) && have / n >= 0.6) {
      add('warning', `family-missing-${f}`, `The ${ctx} uses "${f}" (${have}/${n}) and this event does not.`, exampleOf(peers, f));
    } else if (f in data && have === 0 && f !== 'speakers') {
      add('warning', `family-extra-${f}`, `This event has "${f}", which no recent event of the ${ctx} uses.`);
    }
  }
  for (const f of CONSTANT) {
    if (!(f in data)) continue;
    const vals = peers.filter((p) => f in p.data).map((p) => p.data[f]);
    if (vals.length < 2) continue;
    const top = [...new Set(vals.map((v) => JSON.stringify(v)))]
      .map((s) => [s, vals.filter((v) => JSON.stringify(v) === s).length]).sort((a, b) => b[1] - a[1])[0];
    if (top[1] / vals.length >= 0.7 && !same(data[f], JSON.parse(top[0]))) {
      add('warning', `family-value-${f}`, `${f} differs from the usual in the ${ctx}: here ${JSON.stringify(data[f])}, usual ${top[0]} (${top[1]}/${vals.length}).`);
    }
  }
  const prefixes = peers.map((p) => titlePrefix(p.data.title)).filter(Boolean);
  const mine = titlePrefix(data.title);
  const common = prefixes.length >= 2 && prefixes.filter((p) => p === prefixes[0]).length / peers.length >= 0.7 ? prefixes[0] : null;
  if (common && mine !== common) add('warning', 'family-title', `Titles in the ${ctx} start with "${common}:"; this one starts ${mine ? `with "${mine}:"` : 'differently'}.`);
  const hasBody = peers.filter((p) => p.body).length;
  if (!body && hasBody / n >= 0.6) add('warning', 'family-body', `The ${ctx} usually has a Markdown body (${hasBody}/${n}); this one does not.`);
  if (body && hasBody === 0) add('warning', 'family-body-extra', `No recent event of the ${ctx} has a body; this one does.`);
}

function exampleOf(peers, f) {
  const p = peers.find((x) => f in x.data);
  return p ? `Example (${p.slug}): ${f}: ${JSON.stringify(p.data[f])}` : undefined;
}

function finish(issues, allow) {
  return issues.filter((i) => i.level === 'error' || !allow.includes(i.code));
}

function findRoot(abs) {
  let d = path.dirname(abs);
  for (let i = 0; i < 6; i++) {
    if (path.basename(d) === '_content') return path.dirname(d);
    const up = path.dirname(d);
    if (up === d) break;
    d = up;
  }
  return null;
}

// ---------- CLI ----------

if (process.argv[1]?.endsWith('lint-event.mjs')) {
  const args = process.argv.slice(2);
  const famArg = args.find((a) => a.startsWith('--family='));
  if (famArg) {
    // Family inference for a candidate slug, run from the repo root: no file needed.
    const candidate = famArg.slice(9).replace(/\.md$/, '');
    const evDir = path.join(process.cwd(), '_content', 'events');
    const all = fs.readdirSync(evDir).filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3));
    const family = familyOf(candidate, all.includes(candidate) ? all : [...all, candidate]);
    // Same selection as compareFamily: the event named exactly like the family counts too.
    const peers = family ? all.filter((s) => s !== candidate && (s === family || s.startsWith(`${family}-`))) : [];
    const dated = peers.map((s) => ({ s, d: /^date:\s*"?([\d-]+)/m.exec(fs.readFileSync(path.join(evDir, `${s}.md`), 'utf8'))?.[1] ?? '' }))
      .sort((a, b) => b.d.localeCompare(a.d));
    console.log(JSON.stringify({
      candidate, url_friendly: SLUG_RE.test(candidate), family,
      filename_convention: peers.length >= 2 ? commonPrefix(peers) : null,
      events_in_family: peers.length,
      most_recent: dated.slice(0, 3).map((x) => `${x.s} (${x.d})`),
    }, null, 2));
    process.exit(0);
  }
  const file = args.find((a) => !a.startsWith('--'));
  if (!file) {
    console.error('Usage: node lint-event.mjs <file.md> [--json] [--allow=code1,code2]\n       node lint-event.mjs --family=<candidate-slug>   (run from the repo root)');
    process.exit(2);
  }
  const allow = (args.find((a) => a.startsWith('--allow=')) ?? '').slice(8).split(',').filter(Boolean);
  const result = lintEvent(file, { allow });
  const errors = result.issues.filter((i) => i.level === 'error');
  if (args.includes('--json')) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(`${result.slug} (family: ${result.family ?? 'none'})`);
    for (const i of result.issues) {
      console.log(`  ${i.level === 'error' ? 'ERROR' : 'WARN '} [${i.code}] ${i.message}${i.fix ? `\n         suggestion: ${i.fix}` : ''}`);
    }
    console.log(result.issues.length ? `${errors.length} error(s), ${result.issues.length - errors.length} warning(s)` : 'OK: no issues');
  }
  process.exit(errors.length ? 1 : 0);
}
