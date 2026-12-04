import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Lenis from 'lenis';
import { BookOpen } from 'lucide-react';
import Reveal from './Reveal';
import SectionHeader from './SectionHeader';
import type { BlogPost } from '../types';

/** Only real web links may be opened — never javascript: or data: URLs. */
function safeUrl(url?: string) {
  if (!url) return undefined;
  try {
    const u = new URL(url);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : undefined;
  } catch {
    return undefined;
  }
}

/** Rough reading time at ~220 words a minute. */
function readMins(post: BlogPost) {
  const words = (post.body ?? []).join(' ').split(/\s+/).length;
  return Math.max(1, Math.round(words / 220));
}

interface BlogProps {
  posts: BlogPost[];
}

export default function Blog({ posts }: BlogProps) {
  const [open, setOpen] = useState<BlogPost | null>(null);
  const close = useCallback(() => setOpen(null), []);

  function openPost(post: BlogPost) {
    if (post.body?.length) setOpen(post);
    else {
      const url = safeUrl(post.url);
      if (url) window.open(url, '_blank', 'noopener,noreferrer');
    }
  }

  return (
    <section id="blog">
      <Reveal><SectionHeader icon={<BookOpen size={18} />} title="Blog" color="#2f6b4f" /></Reveal>
      {/* Rows slide in from alternating sides with a skew that straightens out as they arrive. */}
      <div className="blog-list">
        {posts.map((post, i) => {
          const readable = !!post.body?.length || !!safeUrl(post.url);
          return (
            <div className={`blog-slot ${i % 2 ? 'from-left' : 'from-right'}`} key={post.id} data-sfx data-sfx-start="1" data-sfx-end="0.55">
              <button
                type="button"
                className={`blog-item${readable ? '' : ' is-soon'}`}
                onClick={() => openPost(post)}
                disabled={!readable}
              >
                <div>
                  <div className="blog-title">{post.title}</div>
                  {post.summary && <div className="blog-summary">{post.summary}</div>}
                  <div className="blog-meta">
                    {post.date} · {post.category} ·{' '}
                    {post.body?.length ? `${readMins(post)} min read` : readable ? 'Read' : 'Coming soon'}
                  </div>
                </div>
                <span className="blog-arrow" aria-hidden="true">→</span>
              </button>
            </div>
          );
        })}
      </div>
      {/* Rendered on <body> so it sits above the nav, outside the page's stacking layers. */}
      {open && createPortal(<Reader post={open} onClose={close} />, document.body)}
    </section>
  );
}

/** Full-screen article view in the magazine style. Esc or the close button shuts it. */
function Reader({ post, onClose }: { post: BlogPost; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);

  // The article scrolls with its own Lenis instance, weighted like the page.
  // The page's Lenis is stopped while the reader is open (body.reader-open), and
  // data-lenis-prevent keeps it from touching wheel events inside the reader.
  useEffect(() => {
    const wrapper = scrollRef.current;
    const content = wrapper?.firstElementChild as HTMLElement | null;
    if (!wrapper || !content) return;
    const lenis = new Lenis({ wrapper, content, lerp: 0.085, autoRaf: false, syncTouch: false });
    // Reading progress: one transform write per frame, nothing measured here.
    let last = -1;
    lenis.on('scroll', ({ progress }: Lenis) => {
      const p = Math.round((Number.isFinite(progress) ? progress : 0) * 1000) / 1000;
      if (p !== last && barRef.current) {
        last = p;
        barRef.current.style.transform = `scaleX(${p})`;
      }
    });
    let raf = requestAnimationFrame(function frame(time) {
      lenis.raf(time); // milliseconds
      raf = requestAnimationFrame(frame);
    });
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    document.body.classList.add('reader-open');
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('reader-open');
      window.removeEventListener('keydown', onKey);
      prev?.focus({ preventScroll: true });
    };
  }, [onClose]);

  // Group "- " lines that follow each other into one list.
  const blocks: ({ kind: 'h' | 'p'; text: string } | { kind: 'ul'; items: string[] })[] = [];
  for (const b of post.body ?? []) {
    if (b.startsWith('## ')) blocks.push({ kind: 'h', text: b.slice(3) });
    else if (b.startsWith('- ')) {
      const last = blocks[blocks.length - 1];
      if (last && last.kind === 'ul') last.items.push(b.slice(2));
      else blocks.push({ kind: 'ul', items: [b.slice(2)] });
    } else blocks.push({ kind: 'p', text: b });
  }

  return (
    <div className="reader" role="dialog" aria-modal="true" aria-labelledby="reader-title" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <span className="reader-progress" aria-hidden="true"><span ref={barRef} /></span>
      <div className="reader-scroll" ref={scrollRef} data-lenis-prevent>
        <article className="reader-page">
          <div className="reader-bar">
            <span>The Portfolio Issue · Blog</span>
            <button ref={closeRef} type="button" className="reader-close" onClick={onClose} aria-label="Close article">Close ✕</button>
          </div>
          <div className="reader-kicker">{post.category} · {post.date} · {readMins(post)} min read</div>
          <h2 id="reader-title" className="reader-title">{post.title}</h2>
          {post.summary && <p className="reader-dek">{post.summary}</p>}
          <div className="reader-body">
            {blocks.map((b, i) =>
              b.kind === 'h' ? <h3 key={i}>{b.text}</h3>
                : b.kind === 'ul' ? <ul key={i}>{b.items.map((t) => <li key={t}>{t}</li>)}</ul>
                : <p key={i}>{b.text}</p>,
            )}
          </div>
          <div className="reader-end">
            <span>— Joyal Binsu</span>
            <button type="button" className="btn-outline" onClick={onClose}>Back to the issue</button>
          </div>
        </article>
      </div>
    </div>
  );
}
