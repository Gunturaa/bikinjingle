import { ArrowRightGlyph, ClockGlyph } from './Icons';

function formatDateId(isoDate) {
  if (!isoDate) return '';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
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

export function LatestBlogPreview({ blogIndex, onNavigate }) {
  const posts = (blogIndex?.posts || []).slice(0, 6);
  const totalCount = blogIndex?.total || 0;

  if (posts.length === 0) return null;

  const handleLinkClick = (event, path) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    onNavigate(path);
  };

  return (
    <section id="blog" className="block-band block-cream home-blog-band" aria-labelledby="home-blog-heading">
      <div className="container" data-reveal>
        <div className="section-split-head">
          <div>
            <span className="section-kicker is-orange">Blog &amp; Wawasan SEO</span>
            <h2 id="home-blog-heading" className="display-h2">
              Artikel &amp; Panduan Audio Branding.
            </h2>
            <p className="section-lead">
              Pelajari strategi pembuatan jingle, himne, mars perusahaan, hingga sonic branding dari arsip {totalCount} artikel resmi Bikin Jingle.
            </p>
          </div>
          <div className="section-head-action">
            <a
              href="/blog-all/"
              className="btn btn-navy-solid"
              onClick={(e) => handleLinkClick(e, '/blog-all/')}
            >
              <span>Lihat Semua {totalCount} Artikel</span>
              <ArrowRightGlyph size={15} />
            </a>
          </div>
        </div>

        <div className="blog-grid">
          {posts.map((post) => (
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
                <h3 className="blog-card-title">
                  <a
                    href={`/${post.slug}/`}
                    onClick={(e) => handleLinkClick(e, `/${post.slug}/`)}
                  >
                    {post.title}
                  </a>
                </h3>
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
      </div>
    </section>
  );
}
