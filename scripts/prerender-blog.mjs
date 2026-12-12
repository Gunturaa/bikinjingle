import fs from 'node:fs';
import path from 'node:path';

const SITE_URL = 'https://bikinjingle.com';
const DIST_DIR = path.resolve('dist');
const BLOG_DIR = path.resolve('public/blog');
const POSTS_DIR = path.join(BLOG_DIR, 'posts');

// Image paths in the blog data are site-relative (e.g. /wp-content/uploads/...);
// og:image and JSON-LD need absolute URLs.
function absoluteUrl(url) {
  if (!url) return url;
  return url.startsWith('/') ? `${SITE_URL}${url}` : url;
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeXml(str) {
  return escapeHtml(str).replace(/'/g, '&apos;');
}

function buildSeoHtml(template, { title, description, canonicalUrl, ogType, image, jsonLd, ssrFallbackHtml }) {
  let out = template;

  out = out.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  out = out.replace(
    /<meta\s+name="description"[\s\S]*?\/>/i,
    `<meta name="description" content="${escapeHtml(description)}" />`
  );

  const extraMeta = [
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
    `<meta property="og:site_name" content="Bikin Jingle" />`,
    `<meta property="og:type" content="${escapeHtml(ogType)}" />`,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
    image ? `<meta property="og:image" content="${escapeHtml(image)}" />` : '',
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
    jsonLd
      ? `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`
      : ''
  ]
    .filter(Boolean)
    .join('\n    ');

  out = out.replace('</head>', `    ${extraMeta}\n  </head>`);
  out = out.replace('<div id="root"></div>', `<div id="root">${ssrFallbackHtml}</div>`);
  return out;
}

function main() {
  const indexJsonPath = path.join(BLOG_DIR, 'index.json');
  const distIndexPath = path.join(DIST_DIR, 'index.html');

  if (!fs.existsSync(distIndexPath) || !fs.existsSync(indexJsonPath)) {
    console.error('Missing dist/index.html or public/blog/index.json');
    process.exit(1);
  }

  const template = fs.readFileSync(distIndexPath, 'utf-8');
  const blogIndex = JSON.parse(fs.readFileSync(indexJsonPath, 'utf-8'));
  const posts = blogIndex.posts || [];

  // 1. Add canonical & Organization JSON-LD to root homepage dist/index.html
  const homeHtml = buildSeoHtml(template, {
    title: 'Bikin Jingle | Produksi Jingle, Himne & Mars oleh Waiwai Studio',
    description:
      'Layanan produksi dan re-produksi Jingle, Himne, Mars, Mixing & Mastering, serta distribusi ke Spotify, YouTube Music, dan platform digital lainnya. Bagian dari Waiwai Studio sejak 2010.',
    canonicalUrl: `${SITE_URL}/`,
    ogType: 'website',
    image: `${SITE_URL}/images/logo-header.png`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'Bikin Jingle',
      url: SITE_URL,
      logo: `${SITE_URL}/images/logo-header.png`,
      email: 'waiwaistudio@gmail.com',
      foundingDate: '2010'
    },
    ssrFallbackHtml: ''
  });
  fs.writeFileSync(distIndexPath, homeHtml, 'utf-8');

  // 2. Pre-render /blog-all/index.html with crawlable archive links
  const archiveDir = path.join(DIST_DIR, 'blog-all');
  fs.mkdirSync(archiveDir, { recursive: true });
  const archiveLinksHtml = posts
    .map(
      (p) =>
        `<li><a href="/${escapeHtml(p.slug)}/">${escapeHtml(p.title)}</a> — ${escapeHtml(p.date)}</li>`
    )
    .join('');

  const archiveHtml = buildSeoHtml(template, {
    title: 'Blog & Artikel Audio Branding, Jingle, Himne & Mars | Bikin Jingle',
    description: `Kumpulan lengkap ${posts.length} artikel panduan pembuatan jingle, himne, mars perusahaan, sonic branding, dan strategi musik pemasaran oleh Bikin Jingle.`,
    canonicalUrl: `${SITE_URL}/blog-all/`,
    ogType: 'website',
    image: `${SITE_URL}/images/logo-header.png`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Blog Bikin Jingle',
      url: `${SITE_URL}/blog-all/`,
      numberOfItems: posts.length
    },
    ssrFallbackHtml: `<main><h1>Blog Bikin Jingle (${posts.length} Artikel)</h1><p>Arsip lengkap panduan jingle, himne, mars, dan audio branding.</p><ul>${archiveLinksHtml}</ul></main>`
  });
  fs.writeFileSync(path.join(archiveDir, 'index.html'), archiveHtml, 'utf-8');

  // 3. Pre-render every single article at dist/<exact-slug>/index.html
  let generatedCount = 0;
  for (const meta of posts) {
    const postFile = path.join(POSTS_DIR, `${meta.slug}.json`);
    if (!fs.existsSync(postFile)) continue;
    const article = JSON.parse(fs.readFileSync(postFile, 'utf-8'));

    const postDir = path.join(DIST_DIR, meta.slug);
    fs.mkdirSync(postDir, { recursive: true });

    const canonicalUrl = `${SITE_URL}/${meta.slug}/`;
    const articleHtml = buildSeoHtml(template, {
      title: `${article.title} | Bikin Jingle`,
      description: article.excerpt || article.title,
      canonicalUrl,
      ogType: 'article',
      image: absoluteUrl(article.image) || `${SITE_URL}/images/logo-header.png`,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: article.title,
        description: article.excerpt,
        datePublished: article.date,
        dateModified: article.modified || article.date,
        author: { '@type': 'Organization', name: 'Bikin Jingle' },
        publisher: {
          '@type': 'Organization',
          name: 'Bikin Jingle',
          logo: { '@type': 'ImageObject', url: `${SITE_URL}/images/logo-header.png` }
        },
        mainEntityOfPage: canonicalUrl,
        ...(article.image ? { image: absoluteUrl(article.image) } : {})
      },
      ssrFallbackHtml: `<main><article><nav><a href="/">Beranda</a> / <a href="/blog-all/">Blog</a></nav><h1>${escapeHtml(article.title)}</h1><time datetime="${escapeHtml(article.date)}">${escapeHtml(article.date)}</time>${article.html}</article></main>`
    });

    fs.writeFileSync(path.join(postDir, 'index.html'), articleHtml, 'utf-8');
    generatedCount += 1;
  }

  // 4. Generate sitemap.xml & robots.txt
  const today = new Date().toISOString().slice(0, 10);
  const urlEntries = [
    `  <url><loc>${SITE_URL}/</loc><lastmod>${today}</lastmod><priority>1.0</priority></url>`,
    `  <url><loc>${SITE_URL}/blog-all/</loc><lastmod>${posts[0]?.date || today}</lastmod><priority>0.9</priority></url>`,
    ...posts.map(
      (p) =>
        `  <url><loc>${escapeXml(`${SITE_URL}/${p.slug}/`)}</loc><lastmod>${escapeXml(p.modified || p.date || today)}</lastmod><priority>0.8</priority></url>`
    )
  ];

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlEntries.join('\n')}\n</urlset>\n`;
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf-8');

  const robotsTxt = `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;
  fs.writeFileSync(path.join(DIST_DIR, 'robots.txt'), robotsTxt, 'utf-8');

  console.log(
    `SEO Pre-render complete: 1 homepage + 1 /blog-all/ + ${generatedCount} articles = ${generatedCount + 2} static HTML pages + sitemap.xml + robots.txt`
  );
}

main();
