import { Briefcase } from 'lucide-react';
import Reveal from './Reveal';
import SectionHeader from './SectionHeader';
import { internships } from '../data';

/**
 * Internships, laid out like a magazine's contents page: one ruled row per
 * internship with a big serif role, the company in small caps, and a short
 * note. Rows reveal in turn; the rule under each draws itself in.
 */
export default function Internships() {
  return (
    <section id="internships">
      <Reveal><SectionHeader icon={<Briefcase size={18} />} title="Internships" color="#d9442b" /></Reveal>
      <Reveal className="intern-list" stagger>
        {internships.map((item, i) => (
          <article className="intern-row" key={item.org}>
            <span className="intern-num">{String(i + 1).padStart(2, '0')}</span>
            <div className="intern-head">
              <h3 className="intern-role">{item.role}</h3>
              <span className="intern-org">{item.org}</span>
            </div>
            <div className="intern-body">
              <p className="intern-note">{item.summary}</p>
              <div className="intern-tags">
                {item.tags.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            </div>
            <span className="intern-rule" aria-hidden="true" />
          </article>
        ))}
      </Reveal>
    </section>
  );
}
