import { useEffect, useState } from 'react';
import { getYoutubeThumb, getYoutubeThumbFallback } from '../data/studioData';

export function ThumbImage({ videoId, alt, className = '', width = 480, height = 270, priority = false }) {
  const [src, setSrc] = useState(() => getYoutubeThumb(videoId));

  useEffect(() => {
    setSrc(getYoutubeThumb(videoId));
  }, [videoId]);

  const fallback = getYoutubeThumbFallback(videoId);

  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? 'eager' : 'lazy'}
      className={className}
      onError={() => {
        if (src !== fallback) setSrc(fallback);
      }}
      onLoad={(event) => {
        // YouTube returns a 120x90 grey placeholder when maxresdefault does not exist.
        if (event.currentTarget.naturalWidth <= 120 && src !== fallback) {
          setSrc(fallback);
        }
      }}
    />
  );
}
