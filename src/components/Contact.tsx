import { useState } from 'react';
import { Mail, Briefcase, GitBranch, Phone, Send, FileText } from 'lucide-react';
import Reveal from './Reveal';
import SectionHeader from './SectionHeader';
import { contactEmail, contactPhone, contactPhoneHref, googleForm, githubUrl, githubUsername, linkedinUrl, resumeUrl } from '../data';

interface ContactProps {
  onNotify: (msg: string) => void;
}

type Status = { text: string; ok: boolean } | null;

export default function Contact({ onNotify }: ContactProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [trap, setTrap] = useState('');
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<Status>(null);

  async function sendMessage() {
    // Hidden "honeypot" field: people never see it, spam bots fill it in. Drop those silently.
    if (trap) return;
    if (!name.trim() || !email.trim() || !msg.trim()) {
      onNotify('Please fill all fields.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      onNotify('Please enter a valid email.');
      return;
    }
    setSending(true);
    setStatus(null);
    try {
      // Google Forms accepts the post but doesn't let other sites read its reply
      // ("no-cors"), so a resolved request is as much confirmation as we get.
      // Replies land in the form's Responses tab.
      const body = new URLSearchParams({
        [googleForm.name]: name.trim(),
        [googleForm.email]: email.trim(),
        [googleForm.message]: msg.trim(),
      });
      await fetch(googleForm.action, { method: 'POST', mode: 'no-cors', body });
      setStatus({ text: "✓ Message sent! I'll get back to you soon.", ok: true });
      setName(''); setEmail(''); setMsg('');
    } catch {
      setStatus({ text: '✗ Could not send — check your connection, or email me directly.', ok: false });
    } finally {
      setSending(false);
    }
  }

  return (
    <section id="contact">
      <Reveal><SectionHeader icon={<Mail size={18} />} title="Contact" color="#d9442b" /></Reveal>
      {/* A huge outlined line that slides sideways as the section scrolls past. */}
      <div className="contact-marquee" data-sfx data-sfx-start="1" data-sfx-end="-0.2" aria-hidden="true">
        <div className="contact-marquee-line">
          Say hello <em>—</em> Let's build something <em>—</em> Say hello <em>—</em>
        </div>
      </div>
      <div className="contact-grid">
        <Reveal>
          <p style={{ fontSize: '13px', color: 'var(--muted)', marginBottom: '1.5rem', lineHeight: 1.8 }}>
            Open to internships, projects, and collaborations. <br />Reach out and I'll get back to you.
          </p>
          <div className="contact-links">
            <a href={`mailto:${contactEmail}`} className="contact-link">
              <span className="contact-link-icon"><Mail size={16} /></span>
              <span>
                <span className="contact-link-label">Email</span>
                <span className="contact-link-value">{contactEmail}</span>
              </span>
            </a>
            <a href={linkedinUrl} target="_blank" rel="noopener noreferrer" className="contact-link">
              <span className="contact-link-icon"><Briefcase size={16} /></span>
              <span>
                <span className="contact-link-label">LinkedIn</span>
                <span className="contact-link-value">joyal-binsu ↗</span>
              </span>
            </a>
            <a href={githubUrl} target="_blank" rel="noopener noreferrer" className="contact-link">
              <span className="contact-link-icon"><GitBranch size={16} /></span>
              <span>
                <span className="contact-link-label">GitHub</span>
                <span className="contact-link-value">{githubUsername} ↗</span>
              </span>
            </a>
            <a href={`tel:${contactPhoneHref}`} className="contact-link">
              <span className="contact-link-icon"><Phone size={16} /></span>
              <span>
                <span className="contact-link-label">Phone</span>
                <span className="contact-link-value">{contactPhone}</span>
              </span>
            </a>
            <a href={resumeUrl} target="_blank" rel="noopener" className="contact-link">
              <span className="contact-link-icon"><FileText size={16} /></span>
              <span>
                <span className="contact-link-label">Resume</span>
                <span className="contact-link-value">View PDF ↗</span>
              </span>
            </a>
          </div>
        </Reveal>
        <Reveal className="contact-form">
          <input type="text" placeholder="Name" maxLength={100} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          <input type="email" placeholder="Email" maxLength={254} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <textarea data-lenis-prevent placeholder="Message" rows={5} maxLength={5000} value={msg} onChange={(e) => setMsg(e.target.value)} />
          <input className="hp-field" type="text" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" value={trap} onChange={(e) => setTrap(e.target.value)} />
          <button className="btn-primary" onClick={sendMessage} disabled={sending}>
            {sending ? 'Sending...' : (<><Send size={13} /> Send Message</>)}
          </button>
          {status && (
            <div style={{ fontSize: '12px', letterSpacing: '0.06em', marginTop: '0.5rem', color: status.ok ? 'var(--green)' : 'var(--danger)' }}>
              {status.text}
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
}
