/**
 * The eight-spoke asterisk ornament, drawn as an SVG. (The "✳" character it
 * replaces is shown as a green emoji on iPhones and many Android phones.)
 */
export default function StarGlyph({ size }: { size: number }) {
  return (
    <svg className="dc-glyph" width={size} height={size} viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
      <path d="M20 3v34M3 20h34M8 8l24 24M32 8L8 32" />
    </svg>
  );
}
