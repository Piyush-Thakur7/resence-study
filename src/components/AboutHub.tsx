import { ArrowLeft, Award, BookOpen, Compass, Layers, Users } from 'lucide-react';

interface AboutHubProps {
  onBack: () => void;
}

const NEP_MILESTONES = [
  {
    year: 'Year 1 · Semesters I & II',
    award: 'UG Certificate in Computing / Management',
    accent: 'accent-sky',
    credits: '39–40 Credits',
    detail:
      'Builds mathematical foundations, computer architecture, core problem-solving in C, data structures, communication skills, and multidisciplinary foundations.',
  },
  {
    year: 'Year 2 · Semesters III & IV',
    award: 'UG Diploma',
    accent: 'accent-mint',
    credits: '40 Credits',
    detail:
      'Introduces OOP, DBMS, Software Engineering, Operating Systems, Computer Networks, Python, and specialization electives (AI/ML, Data Science, Full Stack).',
  },
  {
    year: 'Year 3 · Semesters V & VI',
    award: 'Bachelor Degree (BCA / BBA)',
    accent: 'accent-lavender',
    credits: '40 Credits',
    detail:
      'Deepens core engineering, Cloud, Machine Learning, Big Data, Web & Mobile systems, Finance/Marketing analytics, plus minor project work.',
  },
  {
    year: 'Year 4 · Semesters VII & VIII',
    award: 'Honours / Honours with Research',
    accent: 'accent-butter',
    credits: '40 Credits',
    detail:
      'Advanced Generative AI, Deep Learning, MLOps, Capstone Engineering, or supervised Dissertation track under the 4-year CCSU NEP 2020 framework.',
  },
];

const CONTRIBUTORS = [
  {
    name: 'Piyush Singh',
    role: 'Founder & Lead Developer',
    accent: 'accent-sky',
    summary:
      'Architected Resence Study, PWA offline PDF reader, syllabus-verified study engine, and automated notes & model paper pipelines for CCSU NEP BCA and BBA students.',
  },
  {
    name: 'Tanya Agrawal',
    role: 'Research, Academic Audit & UI/UX Advisor',
    accent: 'accent-blush',
    summary:
      'Led official CCSU syllabus alignment audits, competitive UI/UX research reports, flashcard/mock test quality review, and academic resource curation.',
  },
];

export function AboutHub({ onBack }: AboutHubProps) {
  return (
    <section className="workspace app-fade">
      <div className="workspace-topbar">
        <div>
          <button type="button" className="back-btn" onClick={onBack}>
            <ArrowLeft size={14} /> Back to Dashboard
          </button>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            <span className="code-badge">RESENCE STUDY</span>
            <span className="type-badge">CCSU NEP 2020 Portal</span>
          </div>
          <h2 className="workspace-title">About Resence Study &amp; NEP Roadmap</h2>
          <p className="workspace-meta">
            Built for Chaudhary Charan Singh University (CCSU) BCA &amp; BBA students — structured notes, model papers, flashcards, and PYQs in one place.
          </p>
        </div>
      </div>

      <div className="about-grid">
        <div className="panel-card about-mission-card">
          <div className="card-head-inline">
            <Compass size={18} />
            <h3>Why Resence Study Exists</h3>
          </div>
          <p>
            Students waste hours hunting across fragmented WhatsApp groups and broken drives for unit-wise notes, official NEP syllabi, and exam papers. Resence Study organizes every BCA and BBA semester (I–VIII) cleanly around CCSU’s official credit structure.
          </p>
          <div className="about-pillars">
            <span><BookOpen size={14} /> Syllabus-Verified Unit Notes</span>
            <span><Layers size={14} /> 3D Flip Flashcards</span>
            <span><Award size={14} /> CCSU 75-Mark Solved Model Papers</span>
          </div>
        </div>

        {/* CCSU NEP 2020 4-Year Program Structure */}
        <div className="panel-card">
          <div className="card-head-inline">
            <Award size={18} />
            <h3>CCSU NEP 2020 — 4-Year Degree &amp; Exit Structure</h3>
          </div>
          <p className="section-sub-copy">
            Under CCSU’s National Education Policy (NEP) 2020 framework, each completed academic year unlocks a recognized milestone:
          </p>
          <div className="nep-cards-grid">
            {NEP_MILESTONES.map((m) => (
              <div key={m.year} className={`nep-milestone-card ${m.accent}`}>
                <div className="nep-top">
                  <span className="nep-year">{m.year}</span>
                  <span className="nep-credits">{m.credits}</span>
                </div>
                <h4>{m.award}</h4>
                <p>{m.detail}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Contributors Section */}
        <div className="panel-card">
          <div className="card-head-inline">
            <Users size={18} />
            <h3>Contributors &amp; Credits</h3>
          </div>
          <div className="contributors-grid">
            {CONTRIBUTORS.map((c) => (
              <div key={c.name} className={`contributor-card ${c.accent}`}>
                <div className="contributor-avatar" aria-hidden="true">
                  {c.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')}
                </div>
                <div>
                  <h4>{c.name}</h4>
                  <div className="contributor-role">{c.role}</div>
                  <p>{c.summary}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
