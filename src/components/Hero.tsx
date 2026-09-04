import { Sparkles, Download } from 'lucide-react';
import ParticleField from './ParticleField';

interface HeroProps {
  bio?: string;
  /** 1 → fully visible, fading toward 0 as the hero scrolls out of view. */
  fadeAmount?: number;
  /** Pixels to translate the hero content upward as the page scrolls (parallax). */
  lift?: number;
}

const DEFAULT_BIO = (
  <>
    4th year CSE student @ CHRIST University, Bangalore.
    <br />
    Specializing in AI/ML with Honours in Cyber Security.
    <br />
    Building intelligent systems — from RAG chatbots to APK threat detection.
  </>
);

export default function Hero({ bio, fadeAmount = 1, lift = 0 }: HeroProps) {
  return (
    <section id="hero">
      <div className="hero-content" style={{ opacity: fadeAmount, transform: `translateY(${lift}px)` }}>
        <div className="hero-badge fade-in">
          <span className="dot" />
          <Sparkles size={12} /> ML/AI Engineer &amp; Full Stack Developer
        </div>
        <h1 className="hero-name fade-in">
          JOYAL<br />
          <span>BINSU</span>
          <span className="cursor" />
        </h1>
        <p className="hero-desc fade-in">
          {bio ? bio : DEFAULT_BIO}
        </p>
        <div className="hero-actions fade-in">
          <a href="#projects" className="btn-primary">View Projects</a>
          <a href="/Joyal_Binsu_Resume.pdf" download className="btn-outline"><Download size={13} /> Resume</a>
        </div>
        <div className="hero-stats fade-in">
          <div>
            <span className="stat-num">8<span>+</span></span>
            <span className="stat-label">Projects Built</span>
          </div>
          <div>
            <span className="stat-num">75<span>%</span></span>
            <span className="stat-label">Academic Score</span>
          </div>
        </div>
      </div>
      <div className="hero-visual fade-in" style={{ animationDelay: '0.5s' }}>
        <div style={{ opacity: fadeAmount, transform: `translateY(${lift * 0.4}px) scale(${1 + lift * -0.0004})` }}>
          <ParticleField />
        </div>
      </div>
    </section>
  );
}

