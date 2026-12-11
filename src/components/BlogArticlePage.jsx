import { useEffect, useMemo, useState } from 'react';
import { BRAND } from '../data/studioData';
import { ArrowRightGlyph, ChevronGlyph, ClockGlyph, ExternalGlyph, MessageGlyph } from './Icons';

function formatDateId(isoDate) {
  if (!isoDate) return '';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(new Date(`${isoDate}T00:00:00`));
  } catch {
    return isoDate;
  }
}

export function BlogArticlePage({ slug, blogIndex, onNavigate }) {
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setNotFound(false);

    fetch(`/blog/posts/${encodeURIComponent(slug)}.json`)
      .then((res) => {
        if (!res.ok) throw new Error('NOT_FOUND');
        return res.json();
      })
      .then((data) => {
        if (!cancelled) {
          setArticle(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setArticle(null);
          setNotFound(true);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  const { relatedPosts, prevPost, nextPost } = useMemo(() => {
    const posts = blogIndex?.posts || [];
    const currentIdx = posts.findIndex((item) => item.slug === slug);
    const currentTopic = article?.topic || (currentIdx >= 0 ? posts[currentIdx].topic : '');

    const sameTopic = posts
      .filter((item) => item.slug !== slug && (!currentTopic || item.topic === currentTopic))
      .slice(0, 5);
    const related =
      sameTopic.length >= 4
        ? sameTopic
        : [
            ...sameTopic,
            ...posts.filter(
              (item) => item.slug !== slug && !sameTopic.some((r) => r.slug === item.slug)
            )
          ].slice(0, 5);

    return {
      relatedPosts: related,
      prevPost: currentIdx > 0 ? posts[currentIdx - 1] : null,
      nextPost: currentIdx >= 0 && currentIdx < posts.length - 1 ? posts[currentIdx + 1] : null
    };
  }, [blogIndex, slug, article?.topic]);

  const handleLinkClick = (event, path) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    onNavigate(path);
  };

  // Intercept clicks on relative internal links inside sanitized article body
  const handleArticleBodyClick = (event) => {
    const anchor = event.target.closest('a[href]');
    if (!anchor) return;
    const href = anchor.getAttribute('href');
    if (!href || href.startsWith('http://') || href.startsWith('https://') || href.startsWith('mailto:')) {
      return;
    }
    if (href.startsWith('/')) {
      event.preventDefault();
      onNavigate(href);
    }
  };

  if (loading) {
    return (
      <div className="blog-page-wrap">
        <section className="blog-hero-band">
          <div className="container">
            <p className="blog-hero-lead">Memuat artikel...</p>
          </div>
        </section>
      </div>
    );
  }

  if (notFound || !article) {
    return (
      <div className="blog-page-wrap">
        <section className="blog-hero-band">
          <div className="container">
            <h1 className="blog-hero-title">Artikel tidak ditemukan.</h1>
            <p className="blog-hero-lead">
              Tautan artikel mungkin sudah berubah atau tidak tersedia. Jelajahi ratusan panduan audio branding di arsip blog kami.
            </p>
            <div className="hero-cta-row" style={{ marginTop: '24px' }}>
              <a
                href="/blog-all/"
                className="btn btn-vibrant-cta"
                onClick={(e) => handleLinkClick(e, '/blog-all/')}
              >
                <span>Buka Semua Artikel Blog</span>
                <ArrowRightGlyph size={15} />
              </a>
              <a
                href="/"
                className="btn btn-navy-outline"
                onClick={(e) => handleLinkClick(e, '/')}
              >
                Kembali ke Beranda
              </a>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="blog-page-wrap">
      <section className="blog-article-hero">
        <div className="container article-hero-container">
          <nav className="blog-breadcrumb" aria-label="Breadcrumb">
            <a href="/" onClick={(e) => handleLinkClick(e, '/')}>
              Beranda
            </a>
            <span aria-hidden="true">/</span>
            <a href="/blog-all/" onClick={(e) => handleLinkClick(e, '/blog-all/')}>
              Blog
            </a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{article.topic}</span>
          </nav>

          <h1 className="article-display-title">{article.title}</h1>

          <div className="article-meta-bar">
            <span>{article.author}</span>
            <span aria-hidden="true">·</span>
            <time dateTime={article.date}>{formatDateId(article.date)}</time>
            <span aria-hidden="true">·</span>
            <span className="blog-meta-read is-on-dark">
              <ClockGlyph size={14} />
              <span>{article.readMinutes} menit baca</span>
            </span>
          </div>
        </div>
      </section>

      <section className="block-band block-cream article-body-band">
        <div className="container article-layout-grid">
          <article className="article-main-card">
            {article.image && (
              <figure className="article-featured-figure">
                <img
                  src={article.image}
                  alt={article.imageAlt || article.title}
                  width="960"
                  height="540"
                  className="article-featured-img"
                />
              </figure>
            )}

            {/* Pre-sanitized static article HTML generated by allowlist sanitizer */}
            <div
              className="article-prose"
              onClick={handleArticleBodyClick}
              dangerouslySetInnerHTML={{ __html: article.html }}
            />

            <div className="article-bottom-nav">
              {prevPost && (
                <a
                  href={`/${prevPost.slug}/`}
                  className="article-neighbor-link"
                  onClick={(e) => handleLinkClick(e, `/${prevPost.slug}/`)}
                >
                  <span className="article-neighbor-label">
                    <ChevronGlyph direction="left" size={14} />
                    <span>Artikel Lebih Baru</span>
                  </span>
                  <strong>{prevPost.title}</strong>
                </a>
              )}
              {nextPost && (
                <a
                  href={`/${nextPost.slug}/`}
                  className="article-neighbor-link is-next"
                  onClick={(e) => handleLinkClick(e, `/${nextPost.slug}/`)}
                >
                  <span className="article-neighbor-label">
                    <span>Artikel Sebelumnya</span>
                    <ChevronGlyph direction="right" size={14} />
                  </span>
                  <strong>{nextPost.title}</strong>
                </a>
              )}
            </div>
          </article>

          <aside className="article-sidebar" aria-label="Konsultasi dan artikel terkait">
            <div className="article-cta-box">
              <span className="section-kicker is-amber-soft">Butuh Jingle / Mars?</span>
              <h2 className="article-cta-title">
                Ubah Brief Tertulis Jadi Musik Brand yang Melekat.
              </h2>
              <p className="article-cta-desc">
                Produksi Jingle, Himne, Mars, Mixing &amp; Mastering, hingga Distribusi ke Spotify &amp; YouTube Music.
              </p>
              <div className="article-cta-actions">
                <a
                  href="/#brief"
                  className="btn btn-vibrant-cta"
                  onClick={(e) => handleLinkClick(e, '/#brief')}
                >
                  <span>Kirim Brief Proyek</span>
                  <ArrowRightGlyph size={15} />
                </a>
                <a
                  href={BRAND.admins[0].waBase}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="wa-direct-tile"
                >
                  <span className="wa-tile-left">
                    <MessageGlyph size={15} />
                    <span>WhatsApp {BRAND.admins[0].label}</span>
                  </span>
                  <ExternalGlyph size={14} />
                </a>
              </div>
            </div>

            {relatedPosts.length > 0 && (
              <div className="article-related-box">
                <h2 className="article-related-heading">Artikel Terkait</h2>
                <ul className="article-related-list">
                  {relatedPosts.map((rel) => (
                    <li key={rel.slug}>
                      <a
                        href={`/${rel.slug}/`}
                        className="article-related-link"
                        onClick={(e) => handleLinkClick(e, `/${rel.slug}/`)}
                      >
                        <span className="article-related-topic">{rel.topic}</span>
                        <strong>{rel.title}</strong>
                      </a>
                    </li>
                  ))}
                </ul>
                <a
                  href="/blog-all/"
                  className="blog-card-readlink"
                  onClick={(e) => handleLinkClick(e, '/blog-all/')}
                >
                  <span>Lihat Semua Artikel Blog</span>
                  <ArrowRightGlyph size={14} />
                </a>
              </div>
            )}
          </aside>
        </div>
      </section>
    </div>
  );
}
