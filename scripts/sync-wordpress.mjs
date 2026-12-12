#!/usr/bin/env node
/**
 * Sync new and updated posts from the WordPress CMS into the static blog data.
 *
 *   node scripts/sync-wordpress.mjs              # sync for real
 *   node scripts/sync-wordpress.mjs --dry-run    # show what would change, write nothing
 *
 * Source:  ${WP_URL}/wp-json/wp/v2/posts   (default https://cms.bikinjingle.com)
 * Target:  public/blog/index.json, public/blog/posts/<slug>.json,
 *          public/wp-content/uploads/** (images referenced by the posts)
 *
 * Safety rules:
 *  - Posts with author 0 (how the spam posts were created) are never imported, and only
 *    authors listed in SYNC_AUTHORS (default "1,6") are accepted.
 *  - Article HTML is rendered with dangerouslySetInnerHTML, so it is rebuilt from an
 *    allowlist of tags/attributes; scripts, iframes, event handlers and javascript: URLs
 *    never reach the repo.
 *  - Images are only downloaded from the CMS host itself, must be a real image file, and
 *    are capped in size.
 *  - Nothing is ever deleted from the repo except the old file of a renamed post.
 *  - A post whose images cannot be fetched because of a temporary error is deferred to the
 *    next run instead of being published with broken images.
 *
 * Options: --dry-run  --no-images  --no-cron  --fixture <file.json>  --public-dir <dir>
 *          --state-file <file>
 * Env:     WP_URL, SYNC_AUTHORS
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export const TOPICS = ['Jingle', 'Mars', 'Hymne', 'Marketing & Musik', 'Audio Branding'];
export const AUTHOR_NAMES = { 1: 'Tim Bikin Jingle', 6: 'Tim Redaksi Bikin Jingle' };
const DEFAULT_AUTHOR_NAME = 'Tim Bikin Jingle';
const PUBLIC_HOSTS = ['bikinjingle.com', 'www.bikinjingle.com', 'cms.bikinjingle.com'];

// Slugs that would collide with routes or static files of the site.
const RESERVED_SLUGS = new Set([
  'blog', 'blogs', 'blog-all', 'category', 'wp-content', 'wp-json', 'wp-admin', 'images',
  'assets', 'sitemap', 'robots', 'index', 'favicon', 'api', '404',
]);

const IMAGE_EXT = new Set(['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif']);
const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
const MIN_WORDS = 20;
const EXCERPT_LIMIT = 186;
const UA = 'Mozilla/5.0 (compatible; bikinjingle-sync/1.0)';

// ---------------------------------------------------------------------------
// Text helpers
// ---------------------------------------------------------------------------

const NAMED_ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…',
  ndash: '–', mdash: '—', lsquo: '‘', rsquo: '’', ldquo: '“',
  rdquo: '”', laquo: '«', raquo: '»', copy: '©', reg: '®',
  trade: '™', bull: '•', middot: '·', times: '×', eacute: 'é',
};

export function decodeEntities(str) {
  return String(str ?? '').replace(/&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]*);/gi, (match, entity) => {
    if (entity[0] === '#') {
      const code = entity[1].toLowerCase() === 'x' ? parseInt(entity.slice(2), 16) : parseInt(entity.slice(1), 10);
      try {
        return String.fromCodePoint(code);
      } catch {
        return match;
      }
    }
    return NAMED_ENTITIES[entity.toLowerCase()] ?? match;
  });
}

const escapeText = (text) => text.replace(/</g, '&lt;');
const escapeAttr = (value) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function cleanTitle(rendered) {
  return decodeEntities(rendered).replace(/\s+/g, ' ').trim();
}

const BLOCK_TAG_RE = /<\/?(?:p|br|li|ul|ol|h[1-6]|div|blockquote|tr|td|th|table)\b[^>]*>/gi;

/** Plain text of an HTML fragment; block tags become spaces, inline tags vanish. */
export function plainText(html) {
  return decodeEntities(html.replace(BLOCK_TAG_RE, ' ').replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
}

export function makeExcerpt(html) {
  const text = plainText(html);
  if (text.length <= EXCERPT_LIMIT) return text;
  const window = text.slice(0, EXCERPT_LIMIT + 1);
  const cut = window.includes(' ') ? window.slice(0, window.lastIndexOf(' ')) : text.slice(0, EXCERPT_LIMIT);
  return `${cut}...`;
}

export function countWords(html) {
  return html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
}

export function readMinutes(words) {
  // round-half-down of words/210, never below 2 (matches the existing posts)
  return Math.max(2, Math.ceil(words / 210 - 0.5));
}

export function classifyTopic(title, categories = []) {
  for (const name of categories) if (TOPICS.includes(name)) return name;
  const t = title.toLowerCase();
  if (/\b(hymne|himne|hymn)\b/.test(t)) return 'Hymne';
  if (/\bmars\b/.test(t)) return 'Mars';
  if (/audio brand|sonic|audio logo|sound brand|identitas audio/.test(t)) return 'Audio Branding';
  if (/jingle/.test(t)) return 'Jingle';
  return 'Marketing & Musik';
}

export function normalizeSlug(slug) {
  // WordPress keeps percent-encoded characters in some slugs; the site drops the "%".
  const clean = String(slug ?? '').replace(/%/g, '').toLowerCase();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(clean)) return null;
  if (RESERVED_SLUGS.has(clean)) return null;
  return clean;
}

/** Same layout as the existing files: ", " and ": " separators, non-ASCII kept as is. */
export function pyJson(value) {
  if (Array.isArray(value)) return `[${value.map(pyJson).join(', ')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.entries(value).map(([k, v]) => `${JSON.stringify(k)}: ${pyJson(v)}`).join(', ')}}`;
  }
  return JSON.stringify(value);
}

// ---------------------------------------------------------------------------
// URLs and images
// ---------------------------------------------------------------------------

function siteHosts(wpUrl) {
  return new Set([new URL(wpUrl).host.toLowerCase(), ...PUBLIC_HOSTS]);
}

/**
 * Normalizes a URL found in article HTML.
 * Returns { url, external } or null when the URL must not be kept.
 */
export function normalizeLink(raw, wpUrl) {
  const value = decodeEntities(raw).replace(/[\u0000-\u001f\u007f\s]+/g, '').trim();
  if (!value) return null;
  const abs = value.match(/^https?:\/\/([^/?#]+)([^]*)$/i);
  if (abs) {
    if (siteHosts(wpUrl).has(abs[1].toLowerCase())) return { url: abs[2] || '/', external: false };
    return { url: value, external: true };
  }
  if (/^\/\/[^/]/.test(value)) return { url: `https:${value}`, external: true };
  if (/^\/(?!\/)/.test(value) || value.startsWith('#')) return { url: value, external: false };
  if (/^(mailto|tel):/i.test(value)) return { url: value, external: true };
  return null; // javascript:, data:, vbscript:, bare relative paths, ...
}

/** Site-relative upload path ("/wp-content/uploads/...") or null. */
export function uploadPath(raw, wpUrl) {
  const link = normalizeLink(raw, wpUrl);
  if (!link || link.external) return null;
  const clean = link.url.split(/[?#]/)[0];
  return /^\/wp-content\/uploads\/[^]+$/.test(clean) ? clean : null;
}

function decodePath(p) {
  try {
    return decodeURIComponent(p);
  } catch {
    return p;
  }
}

/** Absolute file path inside <publicDir>/wp-content/uploads, or null if it is not safe. */
export function uploadFile(publicDir, localPath) {
  const decoded = decodePath(localPath);
  if (decoded.includes('\\') || /[\u0000-\u001f]/.test(decoded)) return null;
  const segments = decoded.split('/').filter(Boolean);
  if (segments.some((s) => s === '..' || s === '.')) return null;
  const ext = path.extname(decoded).slice(1).toLowerCase();
  if (!IMAGE_EXT.has(ext)) return null;
  const root = path.resolve(publicDir, 'wp-content', 'uploads');
  const file = path.resolve(publicDir, ...segments);
  return file.startsWith(root + path.sep) ? file : null;
}

function sniffImage(buf) {
  if (buf.length < 12) return false;
  const hex = buf.subarray(0, 12).toString('hex');
  return (
    hex.startsWith('ffd8ff') || // jpeg
    hex.startsWith('89504e470d0a1a0a') || // png
    buf.subarray(0, 4).toString('latin1') === 'GIF8' ||
    (buf.subarray(0, 4).toString('latin1') === 'RIFF' && buf.subarray(8, 12).toString('latin1') === 'WEBP') ||
    buf.subarray(4, 12).toString('latin1').startsWith('ftypavif')
  );
}

// ---------------------------------------------------------------------------
// HTML sanitizer (allowlist)
// ---------------------------------------------------------------------------

const ALLOWED_TAGS = new Set(['p', 'br', 'b', 'strong', 'i', 'em', 'u', 'a', 'ul', 'ol', 'li', 'h2', 'h3', 'h4', 'blockquote', 'img']);
const VOID_TAGS = new Set(['br', 'img']);
const TAG_ALIASES = { h1: 'h2' };
const DROP_WITH_CONTENT = new Set(['script', 'style', 'iframe', 'object', 'embed', 'noscript', 'template', 'svg', 'math', 'form', 'textarea', 'select', 'button', 'head', 'title', 'link', 'meta', 'base']);
const TAG_RE = /<!--[^]*?-->|<(\/?)([a-zA-Z][a-zA-Z0-9:-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/g;
const ATTR_RE = /([a-zA-Z_:][\w:.-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

function parseAttrs(attrString) {
  const attrs = {};
  for (const m of attrString.matchAll(ATTR_RE)) {
    const name = m[1].toLowerCase();
    if (!(name in attrs)) attrs[name] = decodeEntities(m[2] ?? m[3] ?? m[4] ?? '');
  }
  return attrs;
}

/**
 * Rebuilds article HTML from an allowlist.
 * Returns { html, images } where images are site-relative upload paths used by <img>.
 */
export function sanitizeHtml(input, wpUrl) {
  const images = new Set();
  const stack = [];
  let out = '';
  let last = 0;
  let m;
  TAG_RE.lastIndex = 0;

  const closeTop = () => {
    out += `</${stack.pop()}>`;
  };

  while ((m = TAG_RE.exec(input))) {
    out += escapeText(input.slice(last, m.index));
    last = TAG_RE.lastIndex;
    if (m[0].startsWith('<!--')) continue;

    const closing = m[1] === '/';
    let name = m[2].toLowerCase();
    name = TAG_ALIASES[name] ?? name;

    if (DROP_WITH_CONTENT.has(name)) {
      if (!closing) {
        const closeRe = new RegExp(`</${name}\\s*>`, 'ig');
        closeRe.lastIndex = last;
        const found = closeRe.exec(input);
        last = found ? closeRe.lastIndex : input.length;
        TAG_RE.lastIndex = last;
      }
      continue;
    }
    if (!ALLOWED_TAGS.has(name)) continue; // unknown tag: drop the tag, keep its text

    if (closing) {
      if (VOID_TAGS.has(name) || !stack.includes(name)) continue;
      while (stack.length) {
        const top = stack[stack.length - 1];
        closeTop();
        if (top === name) break;
      }
      continue;
    }

    const attrs = parseAttrs(m[3]);

    if (name === 'br') {
      out += '<br />';
    } else if (name === 'img') {
      const src = uploadPath(attrs.src ?? '', wpUrl);
      if (!src) continue; // external or unsafe image: dropped
      images.add(src);
      out += `<img src="${escapeAttr(src)}" alt="${escapeAttr((attrs.alt ?? '').trim())}" loading="lazy" decoding="async" />`;
    } else {
      if ((name === 'p' || name === 'li') && stack[stack.length - 1] === name) closeTop();
      if (name === 'a') {
        const link = normalizeLink(attrs.href ?? '', wpUrl);
        if (!link) continue; // unsafe link: keep the text only
        out += `<a href="${escapeAttr(link.url)}"${link.external ? ' target="_blank" rel="noopener noreferrer"' : ''}>`;
      } else {
        out += `<${name}>`;
      }
      stack.push(name);
    }
  }
  out += escapeText(input.slice(last));
  while (stack.length) closeTop();

  const html = out
    .replace(/<p>(?:\s|&nbsp;| )*<\/p>/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return { html, images: [...images] };
}

// ---------------------------------------------------------------------------
// Post conversion
// ---------------------------------------------------------------------------

function featuredImage(wp, wpUrl) {
  const media = wp._embedded?.['wp:featuredmedia']?.[0];
  if (!media || media.code || !media.source_url) return null;
  if (media.media_type && media.media_type !== 'image') return null;
  const image = uploadPath(media.source_url, wpUrl);
  if (!image) return null;
  const sizes = media.media_details?.sizes ?? {};
  const pick = ['medium_large', 'medium', 'large', 'full'].map((k) => sizes[k]?.source_url).find(Boolean);
  const thumb = (pick && uploadPath(pick, wpUrl)) || image;
  const alt = (media.alt_text || '').trim() || cleanTitle(media.title?.rendered ?? '');
  return { image, thumb, alt };
}

/**
 * Converts one WordPress REST post into { entry, full, images } or { skip: reason }.
 */
export function convertPost(wp, { wpUrl, authors }) {
  if (wp.type && wp.type !== 'post') return { skip: 'not a post' };
  if (wp.status && wp.status !== 'publish') return { skip: 'not published' };
  if (!wp.author) return { skip: 'author 0 (spam)' };
  if (!authors.includes(wp.author)) return { skip: `author ${wp.author} not allowed` };

  const slug = normalizeSlug(wp.slug);
  if (!slug) return { skip: `unsafe slug "${wp.slug}"` };
  const title = cleanTitle(wp.title?.rendered ?? '');
  if (!title) return { skip: 'empty title' };

  const { html, images } = sanitizeHtml(wp.content?.rendered ?? '', wpUrl);
  const words = countWords(html);
  if (words < MIN_WORDS) return { skip: `too short (${words} words)` };

  const categories = (wp._embedded?.['wp:term'] ?? [])
    .flat()
    .filter((t) => t?.taxonomy === 'category')
    .map((t) => t.name);
  const featured = featuredImage(wp, wpUrl);

  const entry = {
    id: wp.id,
    slug,
    title,
    excerpt: makeExcerpt(html),
    date: String(wp.date).slice(0, 10),
    modified: String(wp.modified).slice(0, 10),
    topic: classifyTopic(title, categories),
    author: AUTHOR_NAMES[wp.author] ?? DEFAULT_AUTHOR_NAME,
    readMinutes: readMinutes(words),
    thumb: featured ? featured.thumb : null,
    image: featured ? featured.image : null,
    imageAlt: featured ? featured.alt || title : title,
  };
  const full = { ...entry, wordCount: words, html };
  const needed = new Set(images);
  if (featured) {
    needed.add(featured.image);
    needed.add(featured.thumb);
  }
  return { entry, full, images: [...needed] };
}

// ---------------------------------------------------------------------------
// Network
// ---------------------------------------------------------------------------

async function fetchRetry(url, { tries = 3, timeoutMs = 60000 } = {}) {
  let lastError;
  for (let attempt = 1; attempt <= tries; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: '*/*' }, signal: AbortSignal.timeout(timeoutMs) });
      if (res.status < 500 && res.status !== 429) return res;
      lastError = new Error(`HTTP ${res.status} for ${url}`);
    } catch (error) {
      lastError = error;
    }
    if (attempt < tries) await new Promise((r) => setTimeout(r, 2000 * attempt));
  }
  throw lastError;
}

async function getJson(url) {
  const res = await fetchRetry(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return { data: await res.json(), headers: res.headers };
}

async function listPosts(wpUrl) {
  const fields = 'id,slug,date,modified,author,status,type';
  const all = [];
  for (let page = 1, pages = 1; page <= pages; page++) {
    const { data, headers } = await getJson(
      `${wpUrl}/wp-json/wp/v2/posts?per_page=100&page=${page}&status=publish&orderby=modified&order=desc&_fields=${fields}`,
    );
    pages = Number(headers.get('x-wp-totalpages')) || 1;
    all.push(...data);
  }
  return all;
}

async function fetchFull(wpUrl, ids) {
  const out = [];
  for (let i = 0; i < ids.length; i += 20) {
    const chunk = ids.slice(i, i + 20);
    const { data } = await getJson(
      `${wpUrl}/wp-json/wp/v2/posts?include=${chunk.join(',')}&per_page=20&status=publish&_embed=1`,
    );
    out.push(...data);
  }
  const wanted = new Set(ids);
  return out.filter((p) => wanted.has(p.id));
}

/** 'ok' | 'exists' | 'missing'. Throws on temporary failures (caller defers the post). */
async function downloadImage(wpUrl, publicDir, localPath) {
  const file = uploadFile(publicDir, localPath);
  if (!file) return 'missing';
  if (fs.existsSync(file) && fs.statSync(file).size > 0) return 'exists';

  const encoded = decodePath(localPath).split('/').map(encodeURIComponent).join('/');
  const res = await fetchRetry(`${wpUrl}${encoded}`, { timeoutMs: 90000 });
  if (res.status === 404 || res.status === 410 || res.status === 403) return 'missing';
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${localPath}`);

  const declared = Number(res.headers.get('content-length')) || 0;
  if (declared > MAX_IMAGE_BYTES) return 'missing';
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length > MAX_IMAGE_BYTES || !sniffImage(buf)) return 'missing';

  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, buf);
  fs.renameSync(tmp, file);
  return 'ok';
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

function parseArgs(argv, env) {
  const opts = {
    wpUrl: (env.WP_URL || 'https://cms.bikinjingle.com').replace(/\/+$/, ''),
    authors: (env.SYNC_AUTHORS || Object.keys(AUTHOR_NAMES).join(',')).split(',').map((s) => Number(s.trim())).filter(Boolean),
    dryRun: false,
    images: true,
    cron: true,
    fixture: null,
    publicDir: path.join(ROOT, 'public'),
    stateFile: path.join(ROOT, 'scripts', 'sync-state.json'),
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--dry-run') opts.dryRun = true;
    else if (arg === '--no-images') opts.images = false;
    else if (arg === '--no-cron') opts.cron = false;
    else if (arg === '--fixture') opts.fixture = path.resolve(argv[++i]);
    else if (arg === '--public-dir') opts.publicDir = path.resolve(argv[++i]);
    else if (arg === '--state-file') opts.stateFile = path.resolve(argv[++i]);
    else throw new Error(`Unknown option: ${arg}`);
  }
  // https only; plain http is accepted for a local test server.
  if (!/^(https:\/\/|http:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?(?:\/|$))/.test(opts.wpUrl) && !opts.fixture) {
    throw new Error('WP_URL must be an https:// URL');
  }
  return opts;
}

const readJson = (file, fallback) => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf-8')) : fallback);

function writeAtomic(file, text) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, text);
  fs.renameSync(tmp, file);
}

export async function main(argv = process.argv.slice(2), env = process.env) {
  const opts = parseArgs(argv, env);
  const blogDir = path.join(opts.publicDir, 'blog');
  const indexFile = path.join(blogDir, 'index.json');
  const postsDir = path.join(blogDir, 'posts');

  const index = readJson(indexFile, { total: 0, topics: {}, posts: [] });
  const state = readJson(opts.stateFile, {});
  const byId = new Map(index.posts.map((p) => [Number(p.id), p]));
  const slugOwner = new Map(index.posts.map((p) => [p.slug, Number(p.id)]));

  // 1. Wake WP-Cron so scheduled posts that are due get published.
  if (opts.cron && !opts.dryRun && !opts.fixture) {
    await fetchRetry(`${opts.wpUrl}/wp-cron.php?doing_wp_cron`, { tries: 1, timeoutMs: 30000 }).catch(() => {});
  }

  // 2. Decide what needs work.
  const listing = opts.fixture ? JSON.parse(fs.readFileSync(opts.fixture, 'utf-8')) : await listPosts(opts.wpUrl);
  const skipped = [];
  const candidates = [];
  for (const wp of listing) {
    const known = byId.get(wp.id);
    const changed = known
      ? state[wp.id]
        ? state[wp.id] !== wp.modified
        : String(wp.modified).slice(0, 10) > known.modified
      : true;
    if (!changed) continue;
    if (!wp.author) skipped.push([wp.id, wp.slug, 'author 0 (spam)']);
    else candidates.push(wp);
  }
  const wpIds = new Set(listing.map((p) => p.id));
  const orphaned = index.posts.filter((p) => !wpIds.has(Number(p.id))).length;
  console.log(`CMS posts: ${listing.length} | in repo: ${index.posts.length} | to sync: ${candidates.length} | spam skipped: ${skipped.length}`);
  if (orphaned) console.log(`Note: ${orphaned} repo post(s) are no longer published in the CMS (left untouched).`);

  // 3. Convert.
  const full = opts.fixture ? candidates : candidates.length ? await fetchFull(opts.wpUrl, candidates.map((p) => p.id)) : [];
  const accepted = [];
  for (const wp of full) {
    const result = convertPost(wp, opts);
    if (result.skip) {
      skipped.push([wp.id, wp.slug, result.skip]);
      continue;
    }
    const owner = slugOwner.get(result.entry.slug);
    if (owner !== undefined && owner !== result.entry.id) {
      skipped.push([wp.id, wp.slug, `slug already used by post ${owner}`]);
      continue;
    }
    accepted.push({ wp, ...result });
  }

  // 4. Images (a temporary failure defers the whole post to the next run).
  const deferred = [];
  const ready = [];
  let imagesDownloaded = 0;
  for (const post of accepted) {
    if (!opts.images || opts.dryRun) {
      ready.push(post);
      continue;
    }
    try {
      const missing = new Set();
      for (const img of post.images) {
        const status = await downloadImage(opts.wpUrl, opts.publicDir, img);
        if (status === 'ok') imagesDownloaded++;
        if (status === 'missing') missing.add(img);
      }
      if (missing.size) {
        // Permanently unavailable images: drop the <img> tags and unset featured image.
        for (const img of missing) {
          const tag = new RegExp(`<img src="${img.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*>`, 'g');
          post.full.html = post.full.html.replace(tag, '');
        }
        for (const target of [post.entry, post.full]) {
          if (missing.has(target.image)) {
            target.image = null;
            target.thumb = null;
            target.imageAlt = target.title;
          } else if (missing.has(target.thumb)) {
            target.thumb = target.image;
          }
        }
        console.warn(`Post ${post.entry.id}: ${missing.size} image(s) unavailable, dropped`);
      }
      ready.push(post);
    } catch (error) {
      deferred.push([post.entry.id, post.entry.slug, `image download failed: ${error.message}`]);
    }
  }

  // 5. Report / write.
  for (const [id, slug, why] of skipped) console.log(`  skip  ${id} ${slug}: ${why}`);
  for (const [id, slug, why] of deferred) console.log(`  defer ${id} ${slug}: ${why}`);
  for (const post of ready) {
    console.log(`  ${byId.has(post.entry.id) ? 'update' : 'add   '} ${post.entry.id} ${post.entry.date} [${post.entry.topic}] ${post.entry.slug}`);
  }
  if (opts.dryRun) {
    console.log('Dry run: nothing written.');
    return { added: ready.length, skipped: skipped.length, deferred: deferred.length };
  }
  if (!ready.length) {
    console.log('Nothing to write.');
    return { added: 0, skipped: skipped.length, deferred: deferred.length };
  }

  for (const post of ready) {
    const old = byId.get(post.entry.id);
    writeAtomic(path.join(postsDir, `${post.entry.slug}.json`), pyJson(post.full));
    if (old && old.slug !== post.entry.slug) fs.rmSync(path.join(postsDir, `${old.slug}.json`), { force: true });
    byId.set(post.entry.id, post.entry);
    state[post.entry.id] = post.wp.modified;
  }

  const posts = [...byId.values()].sort((a, b) => (a.date === b.date ? b.id - a.id : a.date < b.date ? 1 : -1));
  const counts = {};
  for (const p of posts) counts[p.topic] = (counts[p.topic] ?? 0) + 1;
  const topics = {};
  for (const name of Object.keys(index.topics ?? {})) if (counts[name]) topics[name] = counts[name];
  for (const [name, n] of Object.entries(counts)) if (!(name in topics)) topics[name] = n;

  writeAtomic(indexFile, pyJson({ total: posts.length, topics, posts }));
  const sortedState = Object.fromEntries(Object.entries(state).sort((a, b) => Number(a[0]) - Number(b[0])));
  writeAtomic(opts.stateFile, `${JSON.stringify(sortedState, null, 2)}\n`);
  console.log(`Wrote ${ready.length} post(s), ${imagesDownloaded} new image(s). Total posts: ${posts.length}.`);
  return { added: ready.length, skipped: skipped.length, deferred: deferred.length };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
