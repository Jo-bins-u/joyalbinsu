import { useEffect, useRef, type CSSProperties } from 'react';
import { FolderGit2 } from 'lucide-react';
import Reveal from './Reveal';
import SectionHeader from './SectionHeader';
import ProjectCard from './ProjectCard';
import { useReducedMotion } from '../hooks/useReducedMotion';
import type { Project } from '../types';
import type { Sculpture } from '../three/projectSculpture';

interface ProjectsProps {
  projects: Project[];
}

const CARD_COLORS = ['#d9442b', '#23407a', '#b7791f', '#2f6b4f'];
/** Each emblem keeps its own colour, so adding a project never repaints the others. */
const EMBLEM_COLORS: Record<NonNullable<Project['emblem']>, string> = {
  eventops: '#d9442b',
  chat: '#23407a',
  shield: '#b7791f',
  chart: '#2f6b4f',
  chip: '#2b2724',
};
const colorFor = (p: Project, i: number) => (p.emblem ? EMBLEM_COLORS[p.emblem] : CARD_COLORS[i % CARD_COLORS.length]);

/** Short label for the big background text; falls back to the first part of the name. */
function shortNameOf(project: Project) {
  return project.shortName ?? project.name.split(/\s+[-—–]\s+/)[0];
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

/**
 * Projects with depth.
 *  - Each row has three layers moving at different speeds (big outlined number
 *    and name behind, the card, an accent ring in front).
 *  - Each card swings strongly in 3D as it passes through the screen: tilted
 *    back, smaller and soft on the way in, flat, sharp and lifted at the centre,
 *    tilted away on the way out. Applied in CSS from `--rel`/`--arel`.
 *  - A Three.js sculpture (one per project, see three/projectSculpture.ts) stays
 *    on screen through the section, on the side opposite the current card. It
 *    turns with the scroll and changes from project to project. Click or tap an
 *    emblem to spin it.
 */
export default function Projects({ projects }: ProjectsProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const list = listRef.current;
    if (!list || reduceMotion) return;
    let raf = 0;

    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      list.querySelectorAll<HTMLElement>('.pp-row').forEach((row) => {
        const r = row.getBoundingClientRect();
        const c = r.top + r.height / 2;
        if (r.bottom < -vh || r.top > vh * 2) return; // far off-screen: skip
        const rel = clamp((c - vh / 2) / vh, -1.3, 1.3);
        row.style.setProperty('--rel', rel.toFixed(3));
        row.style.setProperty('--arel', Math.min(1, Math.abs(rel)).toFixed(3));
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [reduceMotion, projects.length]);

  // The Three.js sculpture: loaded on demand, drawn only while the section is on screen.
  useEffect(() => {
    const section = sectionRef.current;
    const list = listRef.current;
    const canvas = canvasRef.current;
    if (!section || !list || !canvas) return;
    let sculpture: Sculpture | undefined;
    let alive = true;
    let running = false;
    let raf = 0;
    let centres: number[] = []; // row centres in page coordinates (measured on resize, not per frame)
    let lastY = window.scrollY;
    let speed = 0;
    const t0 = performance.now();

    const measure = () => {
      const y = window.scrollY;
      centres = Array.from(list.querySelectorAll<HTMLElement>('.pp-row')).map((row) => {
        const r = row.getBoundingClientRect();
        return r.top + y + r.height / 2;
      });
      sculpture?.resize(canvas.clientWidth, canvas.clientHeight);
    };

    const frame = () => {
      raf = 0;
      if (!running || !sculpture) return;
      const y = window.scrollY;
      speed += (y - lastY - speed) * 0.2;
      lastY = y;

      // Which project is at the middle of the screen? f runs 0 → rows-1.
      const mid = y + window.innerHeight / 2;
      let f = 0;
      if (centres.length > 1) {
        if (mid <= centres[0]) f = 0;
        else if (mid >= centres[centres.length - 1]) f = centres.length - 1;
        else {
          const i = centres.findIndex((c, k) => mid >= c && mid < centres[k + 1]);
          f = i + smooth((mid - centres[i]) / (centres[i + 1] - centres[i]));
        }
      }
      // Opposite the current card (cards alternate left/right); on phones keep to the right.
      const narrow = window.innerWidth <= 768;
      const side = (i: number) => (narrow ? 0.74 : i % 2 === 0 ? 0.78 : 0.22);
      const i0 = Math.floor(f);
      const xFrac = side(i0) + (side(Math.min(centres.length - 1, i0 + 1)) - side(i0)) * smooth(f - i0);

      sculpture.update(f, xFrac, reduceMotion ? 0 : speed, reduceMotion ? 0 : (performance.now() - t0) / 1000);
      sculpture.render();
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    import('../three/projectSculpture')
      .then(({ createSculpture }) => {
        if (!alive) return;
        const fallback = ['chat', 'shield', 'chart', 'chip'] as const;
        sculpture = createSculpture(
          canvas,
          projects.map((p, i) => ({
            kind: p.emblem ?? fallback[i % fallback.length],
            color: colorFor(p, i),
          })),
        );
        measure();
        start();
      })
      .catch(() => {
        canvas.style.display = 'none'; // no WebGL: the section still works without the sculpture
      });

    // Click or tap an emblem to spin it; the cursor becomes a pointer over one.
    const toNdc = (e: PointerEvent | MouseEvent) => {
      const r = canvas.getBoundingClientRect();
      return [((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1] as const;
    };
    const overCard = (e: Event) => (e.target as Element | null)?.closest?.('.project-card, a, button');
    const onClick = (e: MouseEvent) => {
      if (!sculpture || reduceMotion || overCard(e)) return;
      const hit = sculpture.hitTest(...toNdc(e));
      if (hit >= 0) sculpture.spin(hit, (performance.now() - t0) / 1000);
    };
    let hoverRaf = 0;
    let lastMove: PointerEvent | null = null;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      lastMove = e;
      if (hoverRaf) return;
      hoverRaf = requestAnimationFrame(() => {
        hoverRaf = 0;
        if (!sculpture || !lastMove) return;
        const hit = !overCard(lastMove) && sculpture.hitTest(...toNdc(lastMove)) >= 0;
        section.style.cursor = hit && !reduceMotion ? 'pointer' : '';
      });
    };
    section.addEventListener('click', onClick);
    section.addEventListener('pointermove', onMove);

    const io = new IntersectionObserver(([entry]) => {
      running = entry.isIntersecting;
      if (running) start();
    });
    io.observe(section);
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    window.addEventListener('resize', measure);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      cancelAnimationFrame(hoverRaf);
      section.removeEventListener('click', onClick);
      section.removeEventListener('pointermove', onMove);
      section.style.cursor = '';
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('resize', measure);
      sculpture?.dispose();
    };
  }, [projects.length, reduceMotion]);

  return (
    <section id="projects" ref={sectionRef}>
      {/* Three.js sculpture, pinned on screen through the section */}
      <div className="pp-stage-track" aria-hidden="true">
        <div className="pp-stage">
          <canvas ref={canvasRef} className="pp-canvas" />
        </div>
      </div>

      <Reveal><SectionHeader icon={<FolderGit2 size={18} />} title="Projects" color="#b7791f" /></Reveal>

      <div className="pp-list" ref={listRef}>
        {projects.map((project, i) => {
          const color = colorFor(project, i);
          return (
            <div
              key={project.id}
              className={`pp-row${i % 2 ? ' is-flip' : ''}`}
              style={{ '--proj-color': color, '--side': i % 2 ? -1 : 1 } as CSSProperties}
            >
              <div className="pp-layer pp-back" aria-hidden="true">
                <span className="pp-num">{String(i + 1).padStart(2, '0')}</span>
              </div>
              <div className="pp-layer pp-title-layer" aria-hidden="true">
                <span className="pp-title">{shortNameOf(project)}</span>
              </div>
              <div className="pp-depth">
                <Reveal className="pp-card">
                  <ProjectCard project={project} color={color} tilt={false} />
                </Reveal>
              </div>
              <div className="pp-layer pp-front" aria-hidden="true">
                <span className="pp-ring" />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
