import { useState } from 'react';
import {
  BRAND,
  CLIENTS,
  PORTFOLIO_TRACKS,
  getYoutubeEmbedUrl
} from '../data/studioData';
import { ThumbImage } from './ThumbImage';
import {
  ArrowRightGlyph,
  CloseGlyph,
  ExpandGlyph,
  PlayGlyph
} from './Icons';

const HERO_SPOTLIGHT_IDS = ['T8WlFFEN764', '3aX1scX2i9k', 'iyLL1aJvDMk', 'NYp-rZv7yEI'];
const HERO_CLIENTS = CLIENTS.slice(0, 5);

export function HeroBentoShowcase({ onOpenModal, onSelectReference, onClientClick }) {
  const spotlightTracks = HERO_SPOTLIGHT_IDS.map((id) =>
    PORTFOLIO_TRACKS.find((track) => track.id === id)
  ).filter(Boolean);

  const [activeTrackId, setActiveTrackId] = useState(spotlightTracks[0]?.id || 'T8WlFFEN764');
  const [isPlaying, setIsPlaying] = useState(false);

  const activeTrack =
    spotlightTracks.find((track) => track.id === activeTrackId) || spotlightTracks[0];

  const handleSwitchTrack = (trackId) => {
    setActiveTrackId(trackId);
    setIsPlaying(false);
  };

  return (
    <section id="beranda" className="hero-block" aria-labelledby="hero-heading">
      <div className="container hero-editorial-grid">
        {/* Left: Open Editorial Typography directly on Deep Royal Navy (Zero Box Wrapper) */}
        <div className="hero-copy-col">
          <p className="hero-eyebrow-line">
            <span className="hero-eyebrow-bar" aria-hidden="true" />
            <span>Bagian dari {BRAND.parentName} · Sejak {BRAND.establishedYear}</span>
          </p>

          <h1 id="hero-heading" className="hero-display-title">
            Bikin Jingle,{' '}
            <span className="hero-title-accent">Himne &amp; Mars</span>{' '}
            yang Langsung Diingat.
          </h1>

          <p className="hero-lead-copy">{BRAND.heroDescription}</p>

          <div className="hero-cta-row">
            <a href="#brief" className="btn btn-vibrant-cta btn-lg">
              <span>Konsultasi &amp; Kirim Brief</span>
              <ArrowRightGlyph size={16} />
            </a>
            <a href="#pilihan" className="btn btn-navy-outline btn-lg">
              <PlayGlyph size={14} />
              <span>Dengar Karya Pilihan</span>
            </a>
          </div>

          <div className="hero-facts-strip" aria-label="Ringkasan pengalaman studio">
            <a href="#portofolio" className="hero-fact-item">
              <strong>{PORTFOLIO_TRACKS.length} Karya</strong>
              <span>Arsip YouTube Asli</span>
            </a>
            <span className="hero-fact-divider" aria-hidden="true" />
            <a href="#tentang" className="hero-fact-item">
              <strong>Sejak {BRAND.establishedYear}</strong>
              <span>Waiwaistudio.com</span>
            </a>
            <span className="hero-fact-divider" aria-hidden="true" />
            <a href="#layanan" className="hero-fact-item">
              <strong>Spotify &amp; YT Music</strong>
              <span>Distribusi &amp; Mastering</span>
            </a>
          </div>

          <div className="hero-proof-bar">
            <span className="hero-proof-label">Dipercaya brand &amp; instansi nasional:</span>
            <div className="hero-client-pills">
              {HERO_CLIENTS.map((client) => (
                <button
                  key={client.name}
                  type="button"
                  className="hero-client-pill"
                  onClick={() => onClientClick(client)}
                  aria-label={
                    client.videoId
                      ? `Putar karya ${client.name}`
                      : `${client.name}, klien Bikin Jingle`
                  }
                  title={client.videoId ? `Putar ${client.workTitle}` : client.name}
                >
                  <img
                    src={client.logoUrl}
                    alt={`Logo ${client.name}`}
                    width="60"
                    height="60"
                    className="hero-client-logo"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Single Commanding Studio Showreel + Album-Style Tracklist (No Stat Boxes) */}
        {activeTrack && (
          <div className="hero-reel-stage">
            <div className="reel-stage-media">
              {isPlaying ? (
                <>
                  <iframe
                    key={activeTrack.id}
                    src={getYoutubeEmbedUrl(activeTrack.id, true)}
                    title={activeTrack.title}
                    width="640"
                    height="360"
                    className="spotlight-iframe"
                    referrerPolicy="strict-origin-when-cross-origin"
                    sandbox="allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                  <button
                    type="button"
                    className="reel-stop-btn"
                    onClick={() => setIsPlaying(false)}
                    aria-label={`Hentikan ${activeTrack.title}`}
                    title="Tutup video"
                  >
                    <CloseGlyph size={15} />
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="spotlight-poster-btn"
                  onClick={() => setIsPlaying(true)}
                  aria-label={`Putar ${activeTrack.title}`}
                >
                  <ThumbImage
                    videoId={activeTrack.id}
                    alt={`Sampul ${activeTrack.title}`}
                    width={640}
                    height={360}
                    priority={true}
                    className="spotlight-poster-img"
                  />
                  <span className="spotlight-poster-scrim">
                    <span className="spotlight-top-meta">
                      <span className="spotlight-eq-label">
                        <span className={`eq-bars ${isPlaying ? 'is-active' : ''}`} aria-hidden="true">
                          <span />
                          <span />
                          <span />
                          <span />
                        </span>
                        <span>Showreel Pilihan</span>
                      </span>
                      <span className="spotlight-cat-tag">{activeTrack.badge}</span>
                    </span>

                    <span className="spotlight-play-fab" aria-hidden="true">
                      <PlayGlyph size={22} />
                    </span>

                    <span className="spotlight-track-meta">
                      <span className="spotlight-client">{activeTrack.client}</span>
                      <span className="spotlight-title">{activeTrack.title}</span>
                    </span>
                  </span>
                </button>
              )}
            </div>

            <div className="hero-tracklist" role="tablist" aria-label="Pilih cuplikan showreel">
              {spotlightTracks.map((track, idx) => {
                const isActive = track.id === activeTrack.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`hero-track-row ${isActive ? 'is-active' : ''}`}
                    onClick={() => handleSwitchTrack(track.id)}
                  >
                    <span className="hero-track-num">{String(idx + 1).padStart(2, '0')}</span>
                    <span className="hero-track-info">
                      <strong>{track.client}</strong>
                      <span>{track.badge}</span>
                    </span>
                    <span className="hero-track-play-hint" aria-hidden="true">
                      {isActive ? 'Aktif' : 'Pilih'}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="hero-reel-footer">
              <button
                type="button"
                className="hero-reel-link"
                onClick={() => onSelectReference(activeTrack.id, activeTrack.title)}
              >
                <span>Jadikan &quot;{activeTrack.client}&quot; referensi brief</span>
                <ArrowRightGlyph size={14} />
              </button>
              <button
                type="button"
                className="hero-reel-expand"
                onClick={() => {
                  setIsPlaying(false);
                  onOpenModal(activeTrack, PORTFOLIO_TRACKS);
                }}
                aria-label={`Buka ${activeTrack.title} di layar penuh`}
              >
                <ExpandGlyph size={14} />
                <span>Layar Penuh</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
