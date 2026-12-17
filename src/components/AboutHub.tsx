import { useEffect, useState } from 'react';
import { ArrowLeft, Award, BookOpen, CheckSquare, Compass, ExternalLink, FileText, GraduationCap, Users } from 'lucide-react';

export type AboutSubTab = 'overview' | 'nep' | 'exam-pattern';

interface AboutHubProps {
  initialTab?: AboutSubTab;
  onBack: () => void;
}

const NEP_MILESTONES = [
  {
    year: 'Year 1 · Semesters I & II',
    award: 'UG Certificate in Computing / Management',
    credits: '39–40 Credits',
    detail:
      'Mathematical foundations, computer architecture, C problem-solving, data structures, management principles, accounting, and AEC/VAC foundations.',
  },
  {
    year: 'Year 2 · Semesters III & IV',
    award: 'UG Diploma',
    credits: '40 Credits',
    detail:
      'OOP, DBMS, Software Engineering, Operating Systems, Networks, Python, Management Accounting, HRM, and stream specialization foundations.',
  },
  {
    year: 'Year 3 · Semesters V & VI',
    award: 'Bachelor Degree (BCA / BBA)',
    credits: '40 Credits',
    detail:
      'Generative AI, Machine Learning, Big Data, Cloud, Strategic Management, Taxation, Corporate Governance, Summer Internship, and Major Project.',
  },
  {
    year: 'Year 4 · Semesters VII & VIII',
    award: 'Honours / Honours with Research',
    credits: '40 Credits',
    detail:
      'Explainable AI, Evolutionary Computation, Cloud Data Lakes, Data Privacy, Advanced Quantitative Research, and 8–20 Credit Dissertation.',
  },
];

const CONTRIBUTORS = [
  {
    name: 'Piyush Singh',
    role: 'Founder & Lead Developer',
    summary:
      'Architected Resence Study, responsive reading engine, deferred aptitude/mock testing system, and syllabus-aligned study notes across BCA & BBA.',
  },
  {
    name: 'Tanya Agrawal',
    role: 'Research, Academic Audit & UI/UX Advisor',
    summary:
      'Conducted official CCSU syllabus audits, academic quality reviews, mock bank verification, and student-centric UI/UX research.',
  },
];

export function AboutHub({ initialTab = 'overview', onBack }: AboutHubProps) {
  const [subTab, setSubTab] = useState<AboutSubTab>(initialTab);

  useEffect(() => {
    setSubTab(initialTab);
  }, [initialTab]);

  return (
    <section className="workspace app-fade">
      <div className="workspace-topbar">
        <div>
          <button type="button" className="back-btn" onClick={onBack}>
            <ArrowLeft size={14} /> Back to Subjects
          </button>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            <span className="code-badge">RESENCE STUDY</span>
            <span className="type-badge">CCSU NEP 2020 Portal</span>
          </div>
          <h2 className="workspace-title">About Resence Study &amp; CCSU NEP Guide</h2>
          <p className="workspace-meta">
            Official degree structure, CCSU End-Semester examination pattern, and contributors.
          </p>
        </div>
      </div>

      <div className="tabs-bar" role="tablist" aria-label="About sections">
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'overview'}
          className={`tab-btn ${subTab === 'overview' ? 'active' : ''}`}
          onClick={() => setSubTab('overview')}
        >
          <Users size={15} /> Overview &amp; Team
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'exam-pattern'}
          className={`tab-btn ${subTab === 'exam-pattern' ? 'active' : ''}`}
          onClick={() => setSubTab('exam-pattern')}
        >
          <FileText size={15} /> CCSU End-Sem Exam Pattern
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'nep'}
          className={`tab-btn ${subTab === 'nep' ? 'active' : ''}`}
          onClick={() => setSubTab('nep')}
        >
          <GraduationCap size={15} /> 4-Year NEP Roadmap
        </button>
      </div>

      {subTab === 'overview' && (
        <div className="about-grid">
          <div className="panel-card about-mission-card">
            <div className="card-head-inline">
              <Compass size={18} />
              <h3>Why Resence Study</h3>
            </div>
            <p>
              Students lose valuable prep time searching scattered drives for unit-wise notes, exam papers, and syllabus-matched lectures. Resence Study organizes every CCSU BCA and BBA semester (I–VIII) in one clean portal.
            </p>
            <div className="about-pillars">
              <span><BookOpen size={14} /> Unit-Wise Notes</span>
              <span><FileText size={14} /> Solved Model Papers</span>
              <span><CheckSquare size={14} /> Randomized Aptitude &amp; MCQ Tests</span>
            </div>
          </div>

          <div className="panel-card">
            <div className="card-head-inline">
              <Users size={18} />
              <h3>Contributors &amp; Credits</h3>
            </div>
            <div className="contributors-grid" style={{ marginTop: '12px' }}>
              {CONTRIBUTORS.map((c) => (
                <div key={c.name} className="contributor-card">
                  <div className="contributor-avatar">
                    {c.name.split(' ').map((n) => n[0]).join('')}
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
      )}

      {subTab === 'exam-pattern' && (
        <div className="about-grid">
          <div className="panel-card">
            <div className="card-head-inline">
              <FileText size={18} />
              <h3>Standard Theory Paper Pattern (75 External + 25 Internal = 100 Marks)</h3>
            </div>
            <p className="section-sub-copy">
              3 Hours Duration · Maximum Marks: 75 (End-Semester University Examination)
            </p>
            <div className="units-list">
              <div className="unit-box">
                <h4>Section A — Very Short Answer Questions (5 × 3 = 15 Marks)</h4>
                <p>All 5 questions are compulsory. Keep answers crisp (4–6 lines, exact definitions, formulas, or mini diagrams).</p>
              </div>
              <div className="unit-box">
                <h4>Section B — Short Answer Questions (2 out of 3 × 7.5 = 15 Marks)</h4>
                <p>Attempt any 2 out of 3 questions. Include worked examples, comparison tables, code/syntax, or step derivations.</p>
              </div>
              <div className="unit-box">
                <h4>Section C — Detailed Answer Questions (3 out of 5 × 15 = 45 Marks)</h4>
                <p>Attempt any 3 out of 5 questions. Use structured subheadings, clean diagrams, numerical verification, and real examples.</p>
              </div>
              <div className="unit-box">
                <h4>Internal Assessment (25 Marks)</h4>
                <p>Evaluated at college level through Sessional Class Tests, Assignments, Presentations, and Regular Attendance.</p>
              </div>
            </div>
          </div>

          <div className="panel-card">
            <div className="card-head-inline">
              <CheckSquare size={18} />
              <h3>Objective / OMR, Practicals &amp; Official CCSU Portals</h3>
            </div>
            <div className="units-list" style={{ marginTop: '10px' }}>
              <div className="unit-box">
                <h4>Value-Added / Qualifying Objective Courses (e.g., EVS / Indian Constitution)</h4>
                <p>100-question / OMR MCQ evaluation pattern across all 4 syllabus units. Use the Objective Test tab inside those subjects for 40-question mixed &amp; unit-wise timed drills.</p>
              </div>
              <div className="unit-box">
                <h4>Practicals, Minor Projects, Internships &amp; Dissertations (100 Marks)</h4>
                <p>Lab records/code execution, 8-week (120-hour) summer internship report with company certificate, and external viva-voce.</p>
              </div>
              <div className="unit-box">
                <h4>Official CCSU News, Date Sheets &amp; Circulars</h4>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '8px' }}>
                  <a
                    href="https://www.ccsuniversity.ac.in/ccsu/notices.php"
                    target="_blank"
                    rel="noreferrer"
                    className="pill-btn"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                  >
                    CCSU Official Notices <ExternalLink size={12} />
                  </a>
                  <a
                    href="https://ccsuweb.in/"
                    target="_blank"
                    rel="noreferrer"
                    className="pill-btn"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                  >
                    CCSU Exam Portal <ExternalLink size={12} />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {subTab === 'nep' && (
        <div className="panel-card">
          <div className="card-head-inline">
            <Award size={18} />
            <h3>CCSU NEP 2020 — 4-Year Degree &amp; Exit Structure</h3>
          </div>
          <p className="section-sub-copy">
            Under CCSU’s 4-Year National Education Policy (NEP) framework, each completed academic year awards a recognized qualification:
          </p>
          <div className="nep-cards-grid">
            {NEP_MILESTONES.map((m) => (
              <div key={m.year} className="nep-milestone-card">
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
      )}
    </section>
  );
}
