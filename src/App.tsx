import { useEffect, useRef, useState } from 'react';
import Nav from './components/Nav';
import Hero, { type IntroStage } from './components/Hero';
import Intro from './components/Intro';
import ScrollDecor from './components/ScrollDecor';
import Internships from './components/Internships';
import NameDock from './components/NameDock';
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
import { useToast } from './hooks/useToast';
import { useScrollProgress } from './hooks/useScrollProgress';
import { useScrollY } from './hooks/useScrollY';
import { useReducedMotion } from './hooks/useReducedMotion';
import { useScrollFx } from './hooks/useScrollFx';
import { useSmoothScroll } from './hooks/useSmoothScroll';
import { initialProjects, initialBlogPosts } from './data';
import type { Project, BlogPost } from './types';

// The admin panel only makes sense for local/offline editing of the source,
// mirroring the original site's `window.location.protocol === 'file:'` gate.
const SHOW_ADMIN = typeof window !== 'undefined' && window.location.protocol === 'file:';

// Play the landing intro on a normal visit; skip it for reduced-motion users
// and for deep links straight to a section (e.g. /#projects).
function shouldPlayIntro() {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  const hash = window.location.hash;
  return !hash || hash === '#hero';
}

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
  useSmoothScroll();
  useScrollFx([blogPosts.length]);
  const p = reduceMotion ? 0 : 1;
  const [introStage, setIntroStage] = useState<IntroStage>(() => (shouldPlayIntro() ? 'intro' : 'done'));
  const heroNameRef = useRef<HTMLSpanElement>(null);
  const logoRef = useRef<HTMLAnchorElement>(null);
  const introActive = introStage !== 'done';

  // Start the intro at the top of the page and keep the page still while it plays.
  useEffect(() => {
    if (!introActive) return;
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    document.body.classList.add('intro-active');
    return () => document.body.classList.remove('intro-active');
  }, [introActive]);

  useEffect(() => {
    document.title = 'Joyal Binsu — ML/AI Engineer';
  }, []);

  function addProject(project: Omit<Project, 'id'>) {
    setProjects((prev) => [...prev, { ...project, id: prev.length ? Math.max(...prev.map((p) => p.id)) + 1 : 1 }]);
  }

  function addBlogPost(post: Omit<BlogPost, 'id'>) {
    setBlogPosts((prev) => [{ ...post, id: prev.length ? Math.max(...prev.map((p) => p.id)) + 1 : 1 }, ...prev]);
  }

  // Scroll distance fed to the cover's parallax layers (0 when reduced motion is on; capped once it's off-screen).
  const heroScroll = Math.min(scrollY, 1600) * p;

  return (
    <>
      <div className="paper-grain" aria-hidden="true" />
      <div className="scroll-progress" style={{ width: `${progress}%` }} />

      <Nav onOpenAdmin={() => setAdminOpen(true)} showAdmin={SHOW_ADMIN} scrollY={scrollY} hidden={introStage === 'intro'} logoRef={logoRef} />
      <NameDock heroNameRef={heroNameRef} logoRef={logoRef} active={introStage === 'done'} />

      <main>
        <ScrollDecor />
        <Hero bio={bio} scroll={heroScroll} stage={introStage} nameRef={heroNameRef} />
        <About status={status} />
        <Internships />
        <Skills />
        <Projects projects={projects} />
        <GitHubStats />
        <Blog posts={blogPosts} />
        <Game />
        <Contact onNotify={showToast} />
      </main>

      <Footer />

      {introActive && (
        <Intro
          targetRef={heroNameRef}
          onFlow={() => setIntroStage((s) => (s === 'intro' ? 'flow' : s))}
          onDone={() => setIntroStage('done')}
        />
      )}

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

