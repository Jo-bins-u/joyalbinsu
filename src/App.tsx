import { useEffect, useState } from 'react';
import Nav from './components/Nav';
import Hero from './components/Hero';
import About from './components/About';
import Skills from './components/Skills';
import Projects from './components/Projects';
import GitHubStats from './components/GitHubStats';
import Blog from './components/Blog';
import Game from './components/Game';
import Contact from './components/Contact';
import Footer from './components/Footer';
import AdminModal from './components/AdminModal';
import Toast from './components/Toast';
import BackToTop from './components/BackToTop';
import ParticleField from './components/ParticleField';
import { useToast } from './hooks/useToast';
import { useScrollProgress } from './hooks/useScrollProgress';
import { useScrollY } from './hooks/useScrollY';
import { useReducedMotion } from './hooks/useReducedMotion';
import { initialProjects, initialBlogPosts } from './data';
import type { Project, BlogPost } from './types';

// The admin panel only makes sense for local/offline editing of the source,
// mirroring the original site's `window.location.protocol === 'file:'` gate.
const SHOW_ADMIN = typeof window !== 'undefined' && window.location.protocol === 'file:';

export default function App() {
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(initialBlogPosts);
  const [status, setStatus] = useState<string>();
  const [bio, setBio] = useState<string>();
  const [adminOpen, setAdminOpen] = useState(false);
  const { message, show, showToast } = useToast();
  const progress = useScrollProgress();
  const scrollY = useScrollY();
  const reduceMotion = useReducedMotion();
  const p = reduceMotion ? 0 : 1;

  useEffect(() => {
    document.title = 'Joyal Binsu — ML/AI Engineer';
  }, []);

  function addProject(project: Omit<Project, 'id'>) {
    setProjects((prev) => [...prev, { ...project, id: prev.length ? Math.max(...prev.map((p) => p.id)) + 1 : 1 }]);
  }

  function addBlogPost(post: Omit<BlogPost, 'id'>) {
    setBlogPosts((prev) => [{ ...post, id: prev.length ? Math.max(...prev.map((p) => p.id)) + 1 : 1 }, ...prev]);
  }

  // Subtle color-mood shift as you travel down the page, on top of the blobs' own parallax drift.
  const heroFade = Math.max(0, 1 - scrollY / 500);
  const heroLift = -scrollY * 0.25 * p;

  return (
    <>
      <div className="bg-mesh" style={{ filter: `hue-rotate(${scrollY * 0.05 * p}deg)` }}>
        <div className="blob-wrap" style={{ transform: `translate3d(0, ${scrollY * 0.18 * p}px, 0)` }}>
          <div className="blob blob-1" />
        </div>
        <div className="blob-wrap" style={{ transform: `translate3d(${-scrollY * 0.06 * p}px, ${-scrollY * 0.12 * p}px, 0)` }}>
          <div className="blob blob-2" />
        </div>
        <div className="blob-wrap" style={{ transform: `translate3d(${scrollY * 0.1 * p}px, ${-scrollY * 0.22 * p}px, 0) rotate(${scrollY * 0.02 * p}deg)` }}>
          <div className="blob blob-3" />
        </div>
      </div>
      <div className="bg-dots" />
      <ParticleField />
      <div className="scroll-progress" style={{ width: `${progress}%` }} />

      <Nav onOpenAdmin={() => setAdminOpen(true)} showAdmin={SHOW_ADMIN} scrollY={scrollY} />

      <main>
        <Hero bio={bio} fadeAmount={heroFade} lift={heroLift} />
        <About status={status} />
        <Skills />
        <Projects projects={projects} />
        <GitHubStats />
        <Blog posts={blogPosts} />
        <Game />
        <Contact onNotify={showToast} />
      </main>

      <Footer />

      <Toast message={message} show={show} />
      <BackToTop scrollY={scrollY} />

      {SHOW_ADMIN && (
        <AdminModal
          open={adminOpen}
          onClose={() => setAdminOpen(false)}
          onNotify={showToast}
          onAddProject={addProject}
          onAddBlog={addBlogPost}
          onUpdateStatus={setStatus}
          onUpdateBio={setBio}
        />
      )}
    </>
  );
}

