export interface Project {
  id: number;
  name: string;
  /** Short name shown large behind the card in the parallax Projects section. */
  shortName?: string;
  description: string;
  tags: string[];
  featuredTags?: string[];
  liveUrl?: string;
  /** Source code (GitHub). */
  codeUrl?: string;
  /** The 3D emblem shown beside the card in the Projects section. */
  emblem?: 'eventops' | 'chat' | 'shield' | 'chip' | 'chart';
}

export interface Internship {
  role: string;
  org: string;
  /** e.g. "Apr – May 2026" */
  period?: string;
  summary: string;
  tags: string[];
}

export interface Achievement {
  /** Academic year, e.g. "2025–26". */
  year: string;
  role: string;
  org: string;
}

export interface SkillGroup {
  label: string;
  skills: string[];
}

export interface BlogPost {
  id: number;
  title: string;
  category: string;
  date: string;
  /** External link (Medium, LinkedIn…). Used when the post has no body here. */
  url?: string;
  /** One-line teaser shown under the title. */
  summary?: string;
  /**
   * The article itself, as plain text blocks (never HTML). A block starting
   * with "## " is a subheading; one starting with "- " lines is a list.
   */
  body?: string[];
}

export interface Photo {
  /** Path under /public, e.g. "/photos/sunset.webp". */
  src: string;
  /** Pixel size of the file — lets the page reserve space so nothing jumps while it loads. */
  width: number;
  height: number;
  /** Describes the picture for screen readers and Google. */
  alt: string;
  /** Short caption shown on the photo, e.g. "Anvesha 2026 — backstage". */
  caption?: string;
}

export interface Point {
  x: number;
  y: number;
}
