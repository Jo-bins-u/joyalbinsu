export interface Project {
  id: number;
  name: string;
  /** Short name shown large behind the card in the parallax Projects section. */
  shortName?: string;
  description: string;
  tags: string[];
  featuredTags?: string[];
  liveUrl?: string;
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
  url?: string;
}

export interface Point {
  x: number;
  y: number;
}
