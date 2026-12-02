import { BookOpen } from 'lucide-react';
import Reveal from './Reveal';
import SectionHeader from './SectionHeader';
import type { BlogPost } from '../types';

interface BlogProps {
  posts: BlogPost[];
}

export default function Blog({ posts }: BlogProps) {
  return (
    <section id="blog">
      <Reveal><SectionHeader icon={<BookOpen size={18} />} title="Blog" color="#2f6b4f" /></Reveal>
      {/* Rows slide in from alternating sides with a skew that straightens out as they arrive. */}
      <div className="blog-list">
        {posts.map((post, i) => (
          <div className={`blog-slot ${i % 2 ? 'from-left' : 'from-right'}`} key={post.id} data-sfx data-sfx-start="1" data-sfx-end="0.55">
          <div
            className="blog-item"
            onClick={post.url ? () => window.open(post.url, '_blank', 'noopener,noreferrer') : undefined}
          >
            <div>
              <div className="blog-title">{post.title}</div>
              <div className="blog-meta">{post.date} · {post.category} · {post.url ? 'Read' : 'Coming soon'}</div>
            </div>
            <span className="blog-arrow">→</span>
          </div>
          </div>
        ))}
      </div>
    </section>
  );
}
