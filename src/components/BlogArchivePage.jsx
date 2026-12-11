import { useEffect, useMemo, useState } from 'react';
import { ArrowRightGlyph, ChevronGlyph, ClockGlyph, SearchGlyph } from './Icons';

const PER_PAGE = 12;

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

function getTopicTone(topic) {
  const low = (topic || '').toLowerCase();
  if (low.includes('mars')) return 'is-cobalt';
  if (low.includes('hymne')) return 'is-coral';
  if (low.includes('audio')) return 'is-emerald';
  if (low.includes('jingle')) return 'is-amber';
  return 'is-navy-tag';
}

export function BlogArchivePage({ blogIndex, isLoading, error, onNavigate, initialPage = 1 }) {
  const [activeTopic, setActiveTopic] = useState('Semua');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(initialPage);

  useEffect(() => {
    setPage(initialPage);
  }, [initialPage]);

  const posts = blogIndex?.posts || [];
  const topics = useMemo(() => {
    const counts = { Semua: posts.length };
    for (const post of posts) {
      counts[post.topic] = (counts[post.topic] || 0) + 1;
    }
    const order = ['Semua', 'Jingle', 'Mars', 'Hymne', 'Audio Branding', 'Marketing & Musik'];
    return order
      .filter((name) => counts[name] > 0)
      .map((name) => ({ name, count: counts[name] }));
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      const topicOk = activeTopic === 'Semua' || post.topic === activeTopic;
      if (!topicOk) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.topic.toLowerCase().includes(q)
      );
    });
  }, [posts, activeTopic, query]);

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / PER_PAGE));
  const safePage = Math.min(Math.max(1, page), totalPages);

  const pagePosts = useMemo(() => {
    const start = (safePage - 1) * PER_PAGE;
    return filteredPosts.slice(start, start + PER_PAGE);
  }, [filteredPosts, safePage]);

  const featuredPost =
    safePage === 1 && activeTopic === 'Semua' && !query.trim() ? pagePosts[0] : null;
  const gridPosts = featuredPost ? pagePosts.slice(1) : pagePosts;

  const handlePageChange = (nextPage) => {
    const clamped = Math.min(Math.max(1, nextPage), totalPages);
    setPage(clamped);
    const nextUrl = clamped > 1 ? `/blog-all/?page=${clamped}` : '/blog-all/';
    window.history.pushState({}, '', nextUrl);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLinkClick = (event, path) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    onNavigate(path);
  };

  const pageNumbers = useMemo(() => {
    const pages = [];
    const start = Math.max(1, safePage - 2);
    const end = Math.min(totalPages, safePage + 2);
    if (start > 1) pages.push(1);
    if (start > 2) pages.push('ellipsis-start');
    for (let i = start; i <= end; i += 1) pages.push(i);
    if (end < totalPages - 1) pages.push('ellipsis-end');
    if (end < totalPages) pages.push(totalPages);
    return pages;
  }, [safePage, totalPages]);

  return (
    <div className="blog-page-wrap">
      {/* Deep Royal Navy Blog Archive Header */}
      <section className="blog-hero-band" aria-labelledby="blog-archive-heading">
        <div className="container">
          <nav className="blog-breadcrumb" aria-label="Breadcrumb">
            <a href="/" onClick={(e) => handleLinkClick(e, '/')}>
              Beranda
            </a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Blog &amp; Artikel</span>
          </nav>

          <div className="blog-hero-split">
            <div>
              <p className="hero-eyebrow-line">
                <span className="hero-eyebrow-bar" aria-hidden="true" />
                <span>Arsip Edukasi &amp; Strategi Audio Branding</span>
              </p>
              <h1 id="blog-archive-heading" className="blog-hero-title">
                Blog Bikin Jingle.
              </h1>
              <p className="blog-hero-lead">
                Kumpulan lengkap {posts.length > 0 ? `${posts.length} artikel` : 'artikel'} panduan pembuatan jingle, himne, mars perusahaan, sonic branding, dan strategi musik pemasaran.
              </p>
            </div>

            <div className="blog-search-panel">
              <label htmlFor="blog-archive-search" className="sr-only">
                Cari artikel blog Bikin Jingle
              </label>
              <div className="search-input-row">
                <span className="search-input-icon" aria-hidden="true">
                  <SearchGlyph size={17} />
                </span>
                <input
                  id="blog-archive-search"
                  type="search"
                  className="text-input has-icon blog-search-input"
                  value={query}
                  maxLength={100}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setPage(1);
                  }}
                  placeholder="Cari panduan jingle, mars, himne, audio logo..."
                />
              </div>
            </div>
          </div>

          {topics.length > 0 && (
            <div className="blog-topic-bar" role="group" aria-label="Filter topik artikel">
              {topics.map((item) => (
                <button
                  key={item.name}
                  type="button"
                  className="blog-topic-btn"
                  aria-pressed={activeTopic === item.name}
                  onClick={() => {
                    setActiveTopic(item.name);
                    setPage(1);
                  }}
                >
                  <span>{item.name}</span>
                  <span className="blog-topic-count">{item.count}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Main Archive Content */}
      <section className="block-band block-slate blog-list-section">
        <div className="container">
          {isLoading ? (
            <div className="blog-state-box" role="status" aria-live="polite">
              <p>Memuat arsip artikel Bikin Jingle...</p>
            </div>
          ) : error ? (
            <div className="blog-state-box" role="alert">
              <p>{error}</p>
              <a
                href="/"
                className="btn btn-navy-solid"
                onClick={(e) => handleLinkClick(e, '/')}
              >
                Kembali ke Beranda
              </a>
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="blog-state-box" role="status">
              <p>Tidak ada artikel yang cocok dengan kata kunci &quot;{query.trim()}&quot;.</p>
              <button
                type="button"
                className="btn btn-navy-solid"
                onClick={() => {
                  setQuery('');
                  setActiveTopic('Semua');
                  setPage(1);
                }}
              >
                Tampilkan Semua Artikel
              </button>
            </div>
          ) : (
            <>
              <div className="blog-results-meta">
                <p aria-live="polite">
                  Menampilkan halaman <strong>{safePage}</strong> dari {totalPages} ·{' '}
                  <strong>{filteredPosts.length}</strong> artikel{' '}
                  {activeTopic !== 'Semua' ? `di topik ${activeTopic}` : ''}
                </p>
              </div>

              {featuredPost && (
                <article className="blog-featured-card">
                  <a
                    href={`/${featuredPost.slug}/`}
                    className="blog-featured-media"
                    onClick={(e) => handleLinkClick(e, `/${featuredPost.slug}/`)}
                  >
                    {featuredPost.thumb ? (
                      <img
                        src={featuredPost.thumb}
                        alt={featuredPost.imageAlt || featuredPost.title}
                        width="720"
                        height="420"
                        className="blog-featured-img"
                      />
                    ) : (
                      <div className="blog-cover-fallback" aria-hidden="true">
                        <span>{featuredPost.topic}</span>
                      </div>
                    )}
                  </a>
                  <div className="blog-featured-body">
                    <div className="blog-card-meta">
                      <span className={`color-badge ${getTopicTone(featuredPost.topic)}`}>
                        {featuredPost.topic}
                      </span>
                      <span className="blog-meta-date">{formatDateId(featuredPost.date)}</span>
                      <span className="blog-meta-read">
                        <ClockGlyph size={14} />
                        <span>{featuredPost.readMinutes} menit baca</span>
                      </span>
                    </div>
                    <h2 className="blog-featured-title">
                      <a
                        href={`/${featuredPost.slug}/`}
                        onClick={(e) => handleLinkClick(e, `/${featuredPost.slug}/`)}
                      >
                        {featuredPost.title}
                      </a>
                    </h2>
                    <p className="blog-featured-excerpt">{featuredPost.excerpt}</p>
                    <a
                      href={`/${featuredPost.slug}/`}
                      className="btn btn-vibrant-cta"
                      onClick={(e) => handleLinkClick(e, `/${featuredPost.slug}/`)}
                    >
                      <span>Baca Artikel Selengkapnya</span>
                      <ArrowRightGlyph size={15} />
                    </a>
                  </div>
                </article>
              )}

              <div className="blog-grid">
                {gridPosts.map((post) => (
                  <article key={post.slug} className="blog-card">
                    <a
                      href={`/${post.slug}/`}
                      className="blog-card-media"
                      onClick={(e) => handleLinkClick(e, `/${post.slug}/`)}
                    >
                      {post.thumb ? (
                        <img
                          src={post.thumb}
                          alt={post.imageAlt || post.title}
                          width="480"
                          height="270"
                          loading="lazy"
                          className="blog-card-img"
                        />
                      ) : (
                        <div className="blog-cover-fallback is-sm" aria-hidden="true">
                          <span>{post.topic}</span>
                        </div>
                      )}
                      <span className={`color-badge blog-card-badge ${getTopicTone(post.topic)}`}>
                        {post.topic}
                      </span>
                    </a>
                    <div className="blog-card-body">
                      <div className="blog-card-meta">
                        <span className="blog-meta-date">{formatDateId(post.date)}</span>
                        <span className="blog-meta-read">
                          <ClockGlyph size={13} />
                          <span>{post.readMinutes} mnt</span>
                        </span>
                      </div>
                      <h2 className="blog-card-title">
                        <a
                          href={`/${post.slug}/`}
                          onClick={(e) => handleLinkClick(e, `/${post.slug}/`)}
                        >
                          {post.title}
                        </a>
                      </h2>
                      <p className="blog-card-excerpt">{post.excerpt}</p>
                      <a
                        href={`/${post.slug}/`}
                        className="blog-card-readlink"
                        onClick={(e) => handleLinkClick(e, `/${post.slug}/`)}
                      >
                        <span>Baca Artikel</span>
                        <ArrowRightGlyph size={14} />
                      </a>
                    </div>
                  </article>
                ))}
              </div>

              {totalPages > 1 && (
                <nav className="blog-pagination" aria-label="Navigasi halaman blog">
                  <button
                    type="button"
                    className="btn btn-outline-ink btn-sm"
                    disabled={safePage <= 1}
                    onClick={() => handlePageChange(safePage - 1)}
                  >
                    <ChevronGlyph direction="left" size={16} />
                    <span>Sebelumnya</span>
                  </button>

                  <div className="blog-page-nums">
                    {pageNumbers.map((item) =>
                      typeof item === 'string' ? (
                        <span key={item} className="blog-page-ellipsis" aria-hidden="true">
                          …
                        </span>
                      ) : (
                        <button
                          key={item}
                          type="button"
                          className={`blog-page-num ${item === safePage ? 'is-current' : ''}`}
                          aria-current={item === safePage ? 'page' : undefined}
                          onClick={() => handlePageChange(item)}
                        >
                          {item}
                        </button>
                      )
                    )}
                  </div>

                  <button
                    type="button"
                    className="btn btn-outline-ink btn-sm"
                    disabled={safePage >= totalPages}
                    onClick={() => handlePageChange(safePage + 1)}
                  >
                    <span>Berikutnya</span>
                    <ChevronGlyph direction="right" size={16} />
                  </button>
                </nav>
              )}
            </>
          )}
        </div>
      </section>

      {/* Conversion Strip */}
      <section className="block-band block-navy blog-cta-strip">
        <div className="container blog-cta-inner">
          <div>
            <span className="section-kicker is-amber-soft">Siap Produksi Audio Brand?</span>
            <h2 className="display-h2 is-on-dark">
              Wujudkan Jingle, Himne, Mars &amp; Distribusi Digital Anda.
            </h2>
            <p className="section-lead is-on-dark">
              Konsultasikan kebutuhan musik brand Anda langsung bersama tim komposer Waiwai Studio — siap tayang hingga Spotify &amp; YouTube Music.
            </p>
          </div>
          <a
            href="/#brief"
            className="btn btn-vibrant-cta btn-lg"
            onClick={(e) => handleLinkClick(e, '/#brief')}
          >
            <span>Kirim Brief Sekarang</span>
            <ArrowRightGlyph size={16} />
          </a>
        </div>
      </section>
    </div>
  );
}
