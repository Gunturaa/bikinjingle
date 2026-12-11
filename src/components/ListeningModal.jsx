import { useEffect, useRef } from 'react';
import { VideoStage } from './VideoStage';
import { ArrowRightGlyph, ChevronGlyph, CloseGlyph } from './Icons';

export function ListeningModal({
  track,
  positionLabel,
  onClose,
  onPrev,
  onNext,
  hasMultiple,
  onUseAsReference
}) {
  const panelRef = useRef(null);
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (!track) return undefined;

    const previouslyFocused = document.activeElement;
    closeBtnRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (hasMultiple && event.key === 'ArrowLeft') {
        event.preventDefault();
        onPrev();
        return;
      }

      if (hasMultiple && event.key === 'ArrowRight') {
        event.preventDefault();
        onNext();
        return;
      }

      if (event.key !== 'Tab' || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (previouslyFocused instanceof HTMLElement) {
        previouslyFocused.focus();
      }
    };
  }, [track, onClose, onPrev, onNext, hasMultiple]);

  if (!track) return null;

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="listening-modal-title"
      >
        <div className="modal-header">
          <div className="modal-title-group">
            <span className="modal-client">
              {track.client}
              {positionLabel ? ` · ${positionLabel}` : ''}
            </span>
            <h2 id="listening-modal-title" className="modal-title">
              {track.title}
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Tutup pemutar karya"
          >
            <CloseGlyph size={20} />
          </button>
        </div>

        <VideoStage
          videoId={track.id}
          title={track.title}
          client={track.client}
          autoPlayOnLoad={true}
        />

        <div className="modal-footer">
          <div className="modal-nav-group">
            {hasMultiple && (
              <>
                <button
                  type="button"
                  className="btn btn-surface btn-sm"
                  onClick={onPrev}
                >
                  <ChevronGlyph direction="left" size={16} />
                  <span>Sebelumnya</span>
                </button>
                <button
                  type="button"
                  className="btn btn-surface btn-sm"
                  onClick={onNext}
                >
                  <span>Berikutnya</span>
                  <ChevronGlyph direction="right" size={16} />
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onUseAsReference(track)}
          >
            <span>Buat Brief Mirip Karya Ini</span>
            <ArrowRightGlyph size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
