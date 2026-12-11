import { memo, useMemo, useState } from 'react';
import { PORTFOLIO_CATEGORIES, PORTFOLIO_TRACKS } from '../data/studioData';
import { ThumbImage } from './ThumbImage';
import { PlayGlyph, SearchGlyph } from './Icons';

const INITIAL_VISIBLE = 6;

function getCategoryTone(category) {
  if (category === 'mars-himne') return 'is-cobalt';
  if (category === 'remake-variasi') return 'is-coral';
  if (category === 'audio-logo-instansi') return 'is-emerald';
  return 'is-amber';
}

const TrackCard = memo(function TrackCard({ track, onOpen, onSelectRef }) {
  const badgeTone = getCategoryTone(track.category);

  return (
    <article className="track-card">
      <button
        type="button"
        className="track-thumb-btn"
        onClick={() => onOpen(track)}
        aria-label={`Putar ${track.title}`}
      >
        <ThumbImage
          videoId={track.id}
          alt={`Sampul karya ${track.title}`}
          className="track-thumb-img"
        />
        <span className="track-thumb-overlay">
          <span className={`color-badge ${badgeTone}`}>{track.badge}</span>
          <span className="track-play-icon" aria-hidden="true">
            <PlayGlyph size={16} />
          </span>
        </span>
      </button>

      <div className="track-card-body">
        <span className="track-client">{track.client}</span>
        <h3 className="track-title">{track.title}</h3>
        <div className="card-actions-row">
          <button
            type="button"
            className="btn btn-navy-solid btn-sm"
            onClick={() => onOpen(track)}
          >
            <PlayGlyph size={12} />
            <span>Putar Karya</span>
          </button>
          <button
            type="button"
            className="btn btn-outline-ink btn-sm"
            onClick={() => onSelectRef(track.id, track.title)}
          >
            Jadikan Referensi
          </button>
        </div>
      </div>
    </article>
  );
});

export function PortfolioExplorer({ onOpenTrack, onSelectReference }) {
  const [activeCategory, setActiveCategory] = useState('semua');
  const [query, setQuery] = useState('');
  const [showAll, setShowAll] = useState(false);

  const categoryCounts = useMemo(() => {
    const counts = { semua: PORTFOLIO_TRACKS.length };
    for (const track of PORTFOLIO_TRACKS) {
      counts[track.category] = (counts[track.category] || 0) + 1;
    }
    return counts;
  }, []);

  const filteredTracks = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return PORTFOLIO_TRACKS.filter((track) => {
      const matchesCat = activeCategory === 'semua' || track.category === activeCategory;
      if (!matchesCat) return false;
      if (!normalized) return true;
      return (
        track.title.toLowerCase().includes(normalized) ||
        track.client.toLowerCase().includes(normalized) ||
        track.badge.toLowerCase().includes(normalized)
      );
    });
  }, [activeCategory, query]);

  const visibleTracks = showAll
    ? filteredTracks
    : filteredTracks.slice(0, INITIAL_VISIBLE);

  const activeCategoryLabel =
    PORTFOLIO_CATEGORIES.find((cat) => cat.id === activeCategory)?.label || 'Semua Karya';

  const handleReset = () => {
    setActiveCategory('semua');
    setQuery('');
    setShowAll(false);
  };

  const handleOpenCard = (track) => {
    onOpenTrack(track, filteredTracks);
  };

  return (
    <section id="portofolio" className="block-band block-slate portfolio-band" aria-labelledby="portfolio-heading">
      <div className="container" data-reveal>
        <div className="section-split-head">
          <div>
            <span className="section-kicker is-navy">Arsip Lengkap</span>
            <h2 id="portfolio-heading" className="display-h2">
              {PORTFOLIO_TRACKS.length} Portofolio Karya Asli.
            </h2>
            <p className="section-lead">
              Cari berdasarkan nama brand, genre, atau kategori — dari jingle ritel, mars korporasi, hingga variasi Hip Hop, Jazz, dan EDM.
            </p>
          </div>
          <div className="search-box">
            <label htmlFor="portfolio-search" className="sr-only">
              Cari klien atau judul karya
            </label>
            <div className="search-input-row">
              <span className="search-input-icon" aria-hidden="true">
                <SearchGlyph size={16} />
              </span>
              <input
                id="portfolio-search"
                type="search"
                className="text-input has-icon"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setShowAll(false);
                }}
                placeholder="Cari brand, mars, atau genre..."
                maxLength={100}
              />
            </div>
          </div>
        </div>

        <div className="portfolio-controls">
          <div className="filter-bar" role="group" aria-label="Filter kategori portofolio">
            {PORTFOLIO_CATEGORIES.map((category) => (
              <button
                key={category.id}
                type="button"
                className="filter-btn"
                aria-pressed={activeCategory === category.id}
                onClick={() => {
                  setActiveCategory(category.id);
                  setShowAll(false);
                }}
              >
                <span>{category.label}</span>
                <span className="filter-count">{categoryCounts[category.id] || 0}</span>
              </button>
            ))}
          </div>

          <p className="portfolio-status-line" aria-live="polite">
            Menampilkan <strong>{visibleTracks.length}</strong> dari {filteredTracks.length} karya · {activeCategoryLabel}
          </p>
        </div>

        {filteredTracks.length === 0 ? (
          <div className="portfolio-empty" role="status">
            <p>Tidak ditemukan karya untuk pencarian &quot;{query.trim()}&quot;.</p>
            <button type="button" className="btn btn-navy-solid" onClick={handleReset}>
              Tampilkan Semua Karya
            </button>
          </div>
        ) : (
          <>
            <div className="portfolio-grid">
              {visibleTracks.map((track) => (
                <TrackCard
                  key={track.id}
                  track={track}
                  onOpen={handleOpenCard}
                  onSelectRef={onSelectReference}
                />
              ))}
            </div>

            {filteredTracks.length > INITIAL_VISIBLE && (
              <div className="portfolio-expand-wrap">
                <button
                  type="button"
                  className="btn btn-vibrant-cta btn-lg"
                  onClick={() => setShowAll((prev) => !prev)}
                >
                  {showAll
                    ? `Ringkas ke ${INITIAL_VISIBLE} Karya`
                    : `Buka Semua ${filteredTracks.length} Karya`}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
