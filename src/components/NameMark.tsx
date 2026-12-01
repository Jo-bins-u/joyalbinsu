import type { CSSProperties, Ref } from 'react';

const LINES = [
  { text: 'Joyal', accent: false },
  { text: 'Binsu', accent: true },
];

interface NameMarkProps {
  markRef?: Ref<HTMLSpanElement>;
}

/**
 * The two-line "Joyal / Binsu" wordmark (second line in accent italics).
 * The intro overlay and the hero heading render the same markup, so the
 * intro copy can be measured and glided precisely onto the hero copy.
 */
export default function NameMark({ markRef }: NameMarkProps) {
  return (
    <span className="name-mark" ref={markRef}>
      {LINES.map((line, i) => (
        <span
          key={line.text}
          className={`name-line${line.accent ? ' is-accent' : ''}`}
          style={{ '--i': i } as CSSProperties}
        >
          <span className="ink">
            <span className="ink-static">{line.text}</span>
          </span>
        </span>
      ))}
    </span>
  );
}
