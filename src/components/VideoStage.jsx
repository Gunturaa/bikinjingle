import { useEffect, useState } from 'react';
import { getYoutubeEmbedUrl, getYoutubeWatchUrl } from '../data/studioData';
import { ThumbImage } from './ThumbImage';
import { ExternalGlyph, PlayGlyph } from './Icons';

export function VideoStage({
  videoId,
  title,
  client,
  autoPlayOnLoad = false,
  onSelectReference
}) {
  const [isPlaying, setIsPlaying] = useState(autoPlayOnLoad);
  const [isLoading, setIsLoading] = useState(autoPlayOnLoad);

  useEffect(() => {
    setIsPlaying(autoPlayOnLoad);
    setIsLoading(autoPlayOnLoad);
  }, [videoId, autoPlayOnLoad]);

  const handleStart = () => {
    setIsPlaying(true);
    setIsLoading(true);
  };

  const handleStop = () => {
    setIsPlaying(false);
    setIsLoading(false);
  };

  return (
    <div className="video-stage">
      <div className="video-frame-wrap">
        {!isPlaying ? (
          <button
            type="button"
            className="video-poster-btn"
            onClick={handleStart}
            aria-label={`Putar video ${title}`}
          >
            <ThumbImage
              videoId={videoId}
              alt={`Sampul video ${title}`}
              width={640}
              height={360}
              className="video-poster-img"
            />
            <div className="video-scrim">
              <span className="video-play-circle" aria-hidden="true">
                <PlayGlyph size={18} />
              </span>
              <div className="video-overlay-info">
                <span className="video-overlay-client">{client}</span>
                <span className="video-overlay-title">{title}</span>
              </div>
            </div>
          </button>
        ) : (
          <>
            {isLoading && (
              <div className="video-loading-overlay" role="status" aria-live="polite">
                <span>Memuat pemutar YouTube untuk {title}...</span>
              </div>
            )}
            <iframe
              key={videoId}
              src={getYoutubeEmbedUrl(videoId, true)}
              title={title}
              width="640"
              height="360"
              className="video-iframe"
              referrerPolicy="strict-origin-when-cross-origin"
              sandbox="allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              onLoad={() => setIsLoading(false)}
            />
          </>
        )}
      </div>

      <div className="video-stage-bar">
        <div className="video-stage-status" aria-live="polite">
          <span>
            {isPlaying
              ? isLoading
                ? 'Menghubungkan ke YouTube...'
                : `Sedang diputar: ${client}`
              : `Siap diputar: ${client}`}
          </span>
        </div>

        <div className="video-stage-actions">
          {isPlaying && (
            <button type="button" className="btn btn-card-secondary" onClick={handleStop}>
              Hentikan
            </button>
          )}
          {onSelectReference && (
            <button
              type="button"
              className="btn btn-card-primary"
              onClick={() => onSelectReference(videoId, title)}
            >
              Jadikan Referensi
            </button>
          )}
          <a
            href={getYoutubeWatchUrl(videoId)}
            target="_blank"
            rel="noopener noreferrer"
            className="video-fallback-link"
          >
            Buka di YouTube
            <ExternalGlyph size={14} />
          </a>
        </div>
      </div>
    </div>
  );
}
