// Run with: node --test scripts/
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import {
  classifyTopic, convertPost, countWords, main, makeExcerpt, normalizeSlug, pyJson, readMinutes,
  sanitizeHtml, uploadFile, uploadPath,
} from './sync-wordpress.mjs';

const WP = 'https://cms.bikinjingle.com';
const clean = (html) => sanitizeHtml(html, WP).html;

test('sanitizer removes scripts, iframes, handlers and dangerous URLs', () => {
  assert.equal(clean('<p>a</p><script>alert(1)</script><p>b</p>'), '<p>a</p><p>b</p>');
  assert.equal(clean('<iframe src="https://evil.example"></iframe>ok'), 'ok');
  assert.equal(clean('<style>p{}</style>x'), 'x');
  assert.equal(clean('<p onclick="x()" style="color:red">hi</p>'), '<p>hi</p>');
  assert.equal(clean('<a href="javascript:alert(1)">x</a>'), 'x');
  assert.equal(clean('<a href="  JaVa\tScRiPt:alert(1)">x</a>'), 'x');
  assert.equal(clean('<a href="data:text/html;base64,AAAA">x</a>'), 'x');
  assert.equal(clean('<a href="&#106;avascript:alert(1)">x</a>'), 'x');
  assert.equal(clean('<img src="x" onerror="alert(1)">'), '');
  assert.equal(clean('<svg onload="alert(1)"><circle/></svg>z'), 'z');
  assert.equal(clean('a <script src=x'), 'a &lt;script src=x');
  assert.ok(!/<script|onerror|javascript:/i.test(clean('<b><scr<script>ipt>alert(1)</scr</script>ipt></b>')));
});

test('sanitizer keeps allowed markup and normalizes links', () => {
  assert.equal(clean('<h5><b>T</b></h5><span style="x">s</span>'), '<b>T</b>s');
  assert.equal(clean('<a href="https://cms.bikinjingle.com/post/">x</a>'), '<a href="/post/">x</a>');
  assert.equal(clean('<a href="https://www.bikinjingle.com/post/">x</a>'), '<a href="/post/">x</a>');
  assert.equal(
    clean('<a href="https://example.com/?a=1&b=2">x</a>'),
    '<a href="https://example.com/?a=1&amp;b=2" target="_blank" rel="noopener noreferrer">x</a>',
  );
  assert.equal(clean('<ul><li>a<p></li></ul>'), '<ul><li>a</li></ul>');
  assert.equal(clean('<p>one<p>two'), '<p>one</p><p>two</p>');
  assert.equal(clean('<b>open'), '<b>open</b>');
  assert.equal(clean('<p>&nbsp;</p><p>x</p>'), '<p>x</p>');
});

test('images: only local uploads are kept and reported', () => {
  const r = sanitizeHtml(
    '<img src="https://cms.bikinjingle.com/wp-content/uploads/2026/01/a.jpg" alt="A &amp; B" class="x" srcset="y">' +
      '<img src="https://evil.example/a.jpg"><img src="/wp-content/themes/x.png">',
    WP,
  );
  assert.equal(r.html, '<img src="/wp-content/uploads/2026/01/a.jpg" alt="A &amp; B" loading="lazy" decoding="async" />');
  assert.deepEqual(r.images, ['/wp-content/uploads/2026/01/a.jpg']);
});

test('the CMS host in content is recognised even when WP_URL points elsewhere', () => {
  const local = 'http://127.0.0.1:1234';
  assert.equal(sanitizeHtml('<a href="https://cms.bikinjingle.com/x/">x</a>', local).html, '<a href="/x/">x</a>');
  assert.deepEqual(
    sanitizeHtml('<img src="https://cms.bikinjingle.com/wp-content/uploads/a.png">', local).images,
    ['/wp-content/uploads/a.png'],
  );
});

test('upload paths cannot escape the uploads folder or use odd extensions', () => {
  const pub = path.join(os.tmpdir(), 'pub');
  assert.ok(uploadFile(pub, '/wp-content/uploads/2026/01/a.jpg'));
  assert.ok(uploadFile(pub, '/wp-content/uploads/2025/02/%F0%9F%90%91.jpg'));
  assert.equal(uploadFile(pub, '/wp-content/uploads/../../etc/passwd.jpg'), null);
  assert.equal(uploadFile(pub, '/wp-content/uploads/%2e%2e/%2e%2e/x.jpg'), null);
  assert.equal(uploadFile(pub, '/wp-content/uploads/a.php'), null);
  assert.equal(uploadFile(pub, '/wp-content/uploads/a.svg'), null);
  assert.equal(uploadFile(pub, '/wp-content/uploads/a\\b.jpg'), null);
  assert.equal(uploadPath('https://evil.example/wp-content/uploads/a.jpg', WP), null);
  assert.equal(uploadPath('/wp-content/plugins/a.jpg', WP), null);
});

test('slugs: encoded characters are dropped, unsafe and reserved slugs rejected', () => {
  assert.equal(normalizeSlug('ide-%e2%86%92-sketch'), 'ide-e28692-sketch');
  assert.equal(normalizeSlug('hello-world'), 'hello-world');
  assert.equal(normalizeSlug('blog-all'), null);
  assert.equal(normalizeSlug('assets'), null);
  assert.equal(normalizeSlug('../x'), null);
  assert.equal(normalizeSlug('a.b'), null);
  assert.equal(normalizeSlug(''), null);
});

test('derived fields follow the existing posts', () => {
  assert.equal(readMinutes(146), 2);
  assert.equal(readMinutes(525), 2);
  assert.equal(readMinutes(526), 3);
  assert.equal(readMinutes(945), 4);
  assert.equal(readMinutes(1062), 5);
  assert.equal(readMinutes(1369), 7);
  assert.equal(classifyTopic('Himne Sekolah yang Berkesan'), 'Hymne');
  assert.equal(classifyTopic('Mars Perusahaan Modern'), 'Mars');
  assert.equal(classifyTopic('Cara Membuat Jingle'), 'Jingle');
  assert.equal(classifyTopic('Strategi Konten', ['Mars']), 'Mars');
  assert.equal(classifyTopic('Strategi Konten', ['Uncategorized']), 'Marketing & Musik');
  assert.equal(countWords('<p>satu dua</p><p>tiga</p>'), 3);
  const long = `<p>${'kata '.repeat(100)}</p>`;
  const ex = makeExcerpt(long);
  assert.ok(ex.endsWith('...') && ex.length <= 189);
  assert.equal(makeExcerpt('<p>pendek</p>'), 'pendek');
});

const post = (over = {}) => ({
  id: 9001, type: 'post', status: 'publish', author: 6, slug: 'artikel-baru',
  date: '2026-12-20T10:00:00', modified: '2026-12-20T10:00:00',
  title: { rendered: 'Jingle &#8211; Baru' },
  content: { rendered: `<p>${'isi artikel '.repeat(40)}</p>` },
  _embedded: {},
  ...over,
});
const opts = { wpUrl: WP, authors: [1, 6] };

test('convertPost refuses spam, unknown authors and unsafe posts', () => {
  assert.ok(convertPost(post(), opts).entry);
  assert.match(convertPost(post({ author: 0 }), opts).skip, /author 0/);
  assert.match(convertPost(post({ author: 7 }), opts).skip, /not allowed/);
  assert.match(convertPost(post({ status: 'draft' }), opts).skip, /not published/);
  assert.match(convertPost(post({ slug: 'blog-all' }), opts).skip, /slug/);
  assert.match(convertPost(post({ title: { rendered: '  ' } }), opts).skip, /empty title/);
  assert.match(convertPost(post({ content: { rendered: '<p>pendek</p>' } }), opts).skip, /too short/);
  const { entry } = convertPost(post(), opts);
  assert.equal(entry.title, 'Jingle – Baru');
  assert.equal(entry.author, 'Tim Redaksi Bikin Jingle');
  assert.equal(entry.date, '2026-12-20');
  assert.equal(entry.image, null);
  assert.equal(entry.imageAlt, entry.title);
});

// --- end to end against a local fake WordPress -------------------------------

const PNG = Buffer.from('89504e470d0a1a0a0000000d4948445200000001000000010806000000', 'hex');

async function withFakeWp(handler, fn) {
  const server = http.createServer(handler);
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  try {
    return await fn(`http://127.0.0.1:${server.address().port}`);
  } finally {
    server.close();
  }
}

test('end to end: imports allowed posts, downloads images, defers on temporary errors', async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sync-'));
  const publicDir = path.join(tmp, 'public');
  const stateFile = path.join(tmp, 'state.json');
  const good = post({
    id: 9001,
    content: { rendered: `<p>${'isi '.repeat(60)}</p><img src="/wp-content/uploads/2026/12/ok.png" alt="ok">` },
  });
  const flaky = post({
    id: 9002, slug: 'gagal-dulu',
    content: { rendered: `<p>${'isi '.repeat(60)}</p><img src="/wp-content/uploads/2026/12/flaky.png">` },
  });
  const spam = post({ id: 9003, slug: 'casino', author: 0 });
  const all = [good, flaky, spam];
  let flakyUp = false;

  await withFakeWp((req, res) => {
    const url = new URL(req.url, 'http://x');
    if (url.pathname === '/wp-json/wp/v2/posts') {
      const ids = url.searchParams.get('include');
      const list = ids ? all.filter((p) => ids.split(',').includes(String(p.id))) : all;
      res.setHeader('X-WP-TotalPages', '1');
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify(list));
    }
    if (url.pathname.endsWith('/ok.png')) return res.end(PNG);
    if (url.pathname.endsWith('/flaky.png')) {
      if (!flakyUp) { res.statusCode = 503; return res.end('down'); }
      return res.end(PNG);
    }
    res.statusCode = 404;
    res.end('no');
  }, async (wpUrl) => {
    const argv = ['--public-dir', publicDir, '--state-file', stateFile, '--no-cron'];
    const env = { WP_URL: wpUrl };
    const first = await main(argv, env);
    assert.equal(first.added, 1);
    assert.equal(first.deferred, 1);

    const index = JSON.parse(fs.readFileSync(path.join(publicDir, 'blog/index.json'), 'utf-8'));
    assert.deepEqual(index.posts.map((p) => p.id), [9001]);
    assert.ok(fs.existsSync(path.join(publicDir, 'wp-content/uploads/2026/12/ok.png')));
    const saved = JSON.parse(fs.readFileSync(path.join(publicDir, 'blog/posts/artikel-baru.json'), 'utf-8'));
    assert.match(saved.html, /<img src="\/wp-content\/uploads\/2026\/12\/ok.png"/);
    assert.ok(!fs.existsSync(path.join(publicDir, 'blog/posts/casino.json')));

    flakyUp = true; // temporary error is over: the deferred post is picked up on the next run
    const second = await main(argv, env);
    assert.equal(second.added, 1);
    const index2 = JSON.parse(fs.readFileSync(path.join(publicDir, 'blog/index.json'), 'utf-8'));
    assert.deepEqual(index2.posts.map((p) => p.id).sort(), [9001, 9002]);
    assert.equal(index2.total, 2);

    const third = await main(argv, env); // nothing changed: nothing written
    assert.equal(third.added, 0);
  });
});

test('pyJson matches the on-disk layout', () => {
  assert.equal(pyJson({ a: [1, 'b'], c: null }), '{"a": [1, "b"], "c": null}');
});
