import { useEffect, useRef, useState } from 'react';
import { getYoutubeEmbedUrl, getYoutubeWatchUrl } from '../data/studioData';
import { ThumbImage } from './ThumbImage';
import { ArrowRightGlyph, ChevronGlyph, CloseGlyph, ExpandGlyph, ExternalGlyph, PlayGlyph } from './Icons';

function getCategoryTone(category) {
  if (category === 'mars-himne') return 'is-cobalt';
  if (category === 'remake-variasi') return 'is-coral';
  if (category === 'audio-logo-instansi') return 'is-emerald';
  return 'is-amber';
}

export function YouTubeReelRail({ tracks, onOpenModal, onSelectReference }) {
  const railRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [playingId, setPlayingId] = useState(null);
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return undefined;

    let rafId = 0;
    const syncScroll = () => {
      rafId = 0;
      const maxScroll = Math.max(1, rail.scrollWidth - rail.clientWidth);
      const pct = Math.min(1, Math.max(0, rail.scrollLeft / maxScroll));
      setScrollPct(pct);

      const cards = rail.querySelectorAll('[data-reel-card]');
      if (cards.length === 0) return;
      const railCenter = rail.scrollLeft + rail.clientWidth / 2;
      let closestIdx = 0;
      let minDist = Infinity;
      cards.forEach((card, idx) => {
        const cardCenter = card.offsetLeft + card.offsetWidth / 2;
        const dist = Math.abs(cardCenter - railCenter);
        if (dist < minDist) {
          minDist = dist;
          closestIdx = idx;
        }
      });
      setActiveIndex(closestIdx);
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(syncScroll);
    };

    syncScroll();
    rail.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      rail.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [tracks.length]);

  const scrollByCard = (direction) => {
    const rail = railRef.current;
    if (!rail) return;
    const firstCard = rail.querySelector('[data-reel-card]');
    const step = firstCard ? firstCard.offsetWidth + 24 : 420;
    rail.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  const scrollToCard = (idx) => {
    const rail = railRef.current;
    if (!rail) return;
    const cards = rail.querySelectorAll('[data-reel-card]');
    const target = cards[idx];
    if (!target) return;
    rail.scrollTo({
      left: Math.max(0, target.offsetLeft - 12),
      behavior: 'smooth'
    });
  };

  return (
    <section id="pilihan" className="block-band block-midnight work-rail-band" aria-labelledby="work-rail-heading">
      <div className="container" data-reveal>
        <div className="section-split-head">
          <div>
            <span className="section-kicker is-amber-soft">Showcase Unggulan</span>
            <h2 id="work-rail-heading" className="display-h2 is-on-dark">
              Karya Pilihan di Beranda.
            </h2>
            <p className="section-lead is-on-dark">
              Dari jingle komersial ritel hingga mars korporasi nasional, putar langsung cuplikan video YouTube karya Bikin Jingle.
            </p>
          </div>
          <div className="section-head-action">
            <a href="#portofolio" className="btn btn-vibrant-cta">
              <span>Lihat Semua 40 Karya</span>
              <ArrowRightGlyph size={15} />
            </a>
          </div>
        </div>

        <div className="reel-stage-wrap">
          <button
            type="button"
            className="reel-edge-arrow is-left"
            onClick={() => scrollByCard(-1)}
            aria-label="Geser video sebelumnya"
          >
            <ChevronGlyph direction="left" size={18} />
          </button>

          <div ref={railRef} className="reel-rail" role="region" aria-label="Daftar geser video YouTube pilihan">
            {tracks.map((track, idx) => {
              const isPlaying = playingId === track.id;
              const isFocused = idx === activeIndex;
              const badgeTone = getCategoryTone(track.category);

              return (
                <article
                  key={track.id}
                  data-reel-card
                  className={`reel-card ${isFocused ? 'is-focused' : ''} ${isPlaying ? 'is-playing' : ''}`}
                >
                  <div className="reel-media">
                    {isPlaying ? (
                      <>
                        <iframe
                          key={track.id}
                          src={getYoutubeEmbedUrl(track.id, true)}
                          title={track.title}
                          width="640"
                          height="360"
                          className="reel-iframe"
                          referrerPolicy="strict-origin-when-cross-origin"
                          sandbox="allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          allowFullScreen
                        />
                        <button
                          type="button"
                          className="reel-stop-btn"
                          onClick={() => setPlayingId(null)}
                          aria-label={`Hentikan ${track.title}`}
                          title="Tutup pemutar"
                        >
                          <CloseGlyph size={15} />
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="reel-poster-btn"
                        onClick={() => {
                          setPlayingId(track.id);
                          scrollToCard(idx);
                        }}
                        aria-label={`Putar video ${track.title}`}
                      >
                        <ThumbImage
                          videoId={track.id}
                          alt={`Sampul video ${track.title}`}
                          className="reel-poster-img"
                          priority={idx < 3}
                        />
                        <span className="reel-poster-scrim">
                          <span className={`color-badge ${badgeTone}`}>{track.badge}</span>
                          <span className="reel-play-circle" aria-hidden="true">
                            <PlayGlyph size={18} />
                          </span>
                        </span>
                      </button>
                    )}
                  </div>

                  <div className="reel-card-body">
                    <div className="reel-card-top">
                      <span className="reel-client">
                        <span className="reel-idx">{String(idx + 1).padStart(2, '0')}</span>
                        <span>{track.client}</span>
                      </span>
                      <div className="reel-card-icons">
                        <button
                          type="button"
                          className="reel-mini-icon-btn"
                          onClick={() => {
                            setPlayingId(null);
                            onOpenModal(track, tracks);
                          }}
                          aria-label={`Buka ${track.title} di layar penuh`}
                          title="Layar penuh"
                        >
                          <ExpandGlyph size={14} />
                        </button>
                        <a
                          href={getYoutubeWatchUrl(track.id)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="reel-mini-icon-btn"
                          aria-label={`Buka ${track.title} di YouTube`}
                          title="Buka di YouTube"
                        >
                          <ExternalGlyph size={14} />
                        </a>
                      </div>
                    </div>

                    <h3 className="reel-title">{track.title}</h3>

                    <div className="card-actions-row">
                      <button
                        type="button"
                        className="btn btn-vibrant-cta btn-sm"
                        onClick={() => {
                          if (isPlaying) {
                            setPlayingId(null);
                          } else {
                            setPlayingId(track.id);
                            scrollToCard(idx);
                          }
                        }}
                      >
                        {isPlaying ? (
                          <>
                            <CloseGlyph size={13} />
                            <span>Tutup Video</span>
                          </>
                        ) : (
                          <>
                            <PlayGlyph size={12} />
                            <span>Putar Video</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        className="btn btn-navy-glass btn-sm"
                        onClick={() => onSelectReference(track.id, track.title)}
                      >
                        Jadikan Referensi
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <button
            type="button"
            className="reel-edge-arrow is-right"
            onClick={() => scrollByCard(1)}
            aria-label="Geser video berikutnya"
          >
            <ChevronGlyph direction="right" size={18} />
          </button>
        </div>

        <div className="reel-footer-meta">
          <div className="reel-progress-track" aria-hidden="true">
            <div
              className="reel-progress-fill"
              style={{ width: `${Math.max(14, Math.round(scrollPct * 100))}%` }}
            />
          </div>
          <span className="reel-counter" aria-live="polite">
            {String(activeIndex + 1).padStart(2, '0')} / {String(tracks.length).padStart(2, '0')}
          </span>
        </div>
      </div>
    </section>
  );
}
