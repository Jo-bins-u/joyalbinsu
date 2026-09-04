import Reveal from './Reveal';
import SectionHeader from './SectionHeader';
import { UserRound } from 'lucide-react';
import { aboutDetails, contactEmail, githubUrl, githubUsername, linkedinUrl } from '../data';

interface AboutProps {
  status?: string;
}

export default function About({ status }: AboutProps) {
  return (
    <section id="about">
      <Reveal><SectionHeader icon={<UserRound size={18} />} title="About" color="#22d3ee" /></Reveal>
      <div className="about-grid">
        <Reveal className="about-text">
          <p>
            I'm Joyal Binsu, a Computer Science student with a deep focus on Artificial Intelligence, Machine
            Learning, and Cybersecurity. I like building systems that are actually useful — not just demos.
          </p>
          <p>
            From RAG-based chatbots to fake APK detection systems, my work sits at the intersection of intelligent
            systems and security. I recently interned at Cezen Technologies as a Cybersecurity AI Intern,
            engineering an AI-powered chatbot for security operations, and previously at Soften Technologies
            building full-stack backend infrastructure.
          </p>
          <p>
            Currently in my 4th year at CHRIST University, Bangalore — looking for opportunities to apply and
            expand my skills.
          </p>
        </Reveal>
        <Reveal className="about-details" stagger>
          {aboutDetails.map((d) => (
            <div className="detail-row" key={d.label}>
              <span className="label">{d.label}</span>
              <span className="value">{d.value}</span>
            </div>
          ))}
          <div className="detail-row">
            <span className="label">Email</span>
            <span className="value"><a href={`mailto:${contactEmail}`}>{contactEmail}</a></span>
          </div>
          <div className="detail-row">
            <span className="label">LinkedIn</span>
            <span className="value">
              <a href={linkedinUrl} target="_blank" rel="noopener noreferrer">joyal-binsu</a>
            </span>
          </div>
          <div className="detail-row">
            <span className="label">GitHub</span>
            <span className="value">
              <a href={githubUrl} target="_blank" rel="noopener noreferrer">{githubUsername}</a>
            </span>
          </div>
          <div className="detail-row">
            <span className="label">Phone</span>
            <span className="value">+91 8547256322</span>
          </div>
          <div className="detail-row">
            <span className="label">Status</span>
            <span className="value" style={{ color: 'var(--green)' }}>● {status || 'Open to Opportunities'}</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
