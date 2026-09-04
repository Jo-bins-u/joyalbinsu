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
      <Reveal><SectionHeader icon={<BookOpen size={18} />} title="Blog" color="#34d399" /></Reveal>
      <Reveal className="blog-list" stagger>
        {posts.map((post) => (
          <div
            className="blog-item"
            key={post.id}
            onClick={post.url ? () => window.open(post.url, '_blank', 'noopener,noreferrer') : undefined}
          >
            <div>
              <div className="blog-title">{post.title}</div>
              <div className="blog-meta">{post.date} · {post.category} · {post.url ? 'Read' : 'Coming soon'}</div>
            </div>
            <span className="blog-arrow">→</span>
          </div>
        ))}
      </Reveal>
    </section>
  );
}
