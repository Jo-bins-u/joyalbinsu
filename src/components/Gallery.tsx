import { useCallback, useEffect, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { Camera } from 'lucide-react';
import Reveal from './Reveal';
import SectionHeader from './SectionHeader';
import { photos, reelUrl } from '../data';
import type { Photo } from '../types';

/**
 * Photography & video — a contact sheet of your own shots.
 * Hidden until `photos` in data.ts has entries.
 *
 * Scroll: each frame is "developed" as it rises — a wipe opens it from the
 * bottom while the picture inside settles from a slight zoom (useScrollFx
 * drives --p). Click a frame to see it large; arrow keys step through.
 */
export default function Gallery() {
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);

  if (!photos.length) return null;

  return (
    <section id="photos">
      <Reveal><SectionHeader icon={<Camera size={18} />} title="Behind the camera" color="#d9442b" /></Reveal>
      <Reveal>
        <p className="gal-intro">
          When I’m not building, I’m shooting and editing — campus fests, people, light. A few frames I like.
        </p>
      </Reveal>

      <div className="gal-grid">
        {photos.map((photo, i) => (
          <figure
            className="gal-item"
            key={photo.src}
            data-sfx
            data-sfx-start="1"
            data-sfx-end="0.55"
            style={{ '--i': i % 3 } as CSSProperties}
          >
            <button type="button" className="gal-frame" onClick={() => setOpen(i)} aria-label={`View larger: ${photo.alt}`}>
              <img
                src={photo.src}
                alt={photo.alt}
                width={photo.width}
                height={photo.height}
                loading="lazy"
                decoding="async"
              />
            </button>
            <figcaption>
              <span>{String(i + 1).padStart(2, '0')}</span>
              {photo.caption ?? photo.alt}
            </figcaption>
          </figure>
        ))}
      </div>

      {reelUrl && (
        <Reveal>
          <a className="btn-outline gal-reel" href={reelUrl} target="_blank" rel="noopener noreferrer">
            Watch the showreel ↗
          </a>
        </Reveal>
      )}

      {open !== null &&
        createPortal(<Lightbox index={open} onIndex={setOpen} onClose={close} />, document.body)}
    </section>
  );
}

function Lightbox({ index, onIndex, onClose }: { index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const photo: Photo = photos[index];
  const count = photos.length;
  const step = useCallback((d: number) => onIndex((index + d + count) % count), [index, count, onIndex]);

  useEffect(() => {
    document.body.classList.add('reader-open'); // stops the page's smooth scroll underneath
    // Capture phase, so the snake game's key listener never sees these keys.
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
      else return;
      e.preventDefault();
      e.stopPropagation();
    };
    window.addEventListener('keydown', onKey, true);
    return () => {
      document.body.classList.remove('reader-open');
      window.removeEventListener('keydown', onKey, true);
    };
  }, [onClose, step]);

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={photo.alt} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <figure className="lightbox-figure" key={photo.src}>
        <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} />
        <figcaption>
          <span>{String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}</span>
          {photo.caption ?? photo.alt}
        </figcaption>
      </figure>
      {count > 1 && (
        <>
          <button type="button" className="lightbox-nav is-prev" onClick={() => step(-1)} aria-label="Previous photo">←</button>
          <button type="button" className="lightbox-nav is-next" onClick={() => step(1)} aria-label="Next photo">→</button>
        </>
      )}
      <button type="button" className="lightbox-close" onClick={onClose} aria-label="Close" autoFocus>Close ✕</button>
    </div>
  );
}
