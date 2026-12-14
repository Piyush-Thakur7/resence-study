import { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Compass,
  Download,
  ExternalLink,
  FileText,
  PlayCircle,
} from 'lucide-react';
import type { SubjectItem } from '../data/syllabus';
import { PdfCanvasViewer } from './PdfCanvasViewer';

interface SubjectWorkspaceProps {
  subject: SubjectItem;
  semesterRoman: string;
  onBack: () => void;
}

type TabKey = 'videos' | 'notes' | 'papers' | 'guide';

export function SubjectWorkspace({
  subject,
  semesterRoman,
  onBack,
}: SubjectWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<TabKey>(
    subject.videos.length > 0 ? 'videos' : 'notes'
  );
  const [activeVideoIdx, setActiveVideoIdx] = useState(0);

  const activeVideo = subject.videos[activeVideoIdx] ?? subject.videos[0];
  const ytSearchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    subject.youtubeSearchQuery
  )}`;

  return (
    <section className="workspace">
      <div className="workspace-topbar">
        <div>
          <button type="button" className="back-btn" onClick={onBack}>
            <ArrowLeft size={14} /> Back to Semester {semesterRoman}
          </button>

          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            <span className="code-badge">{subject.code}</span>
            {subject.practicalCode && (
              <span className="code-badge">{subject.practicalCode}</span>
            )}
            <span className="type-badge">{subject.courseType}</span>
          </div>

          <h2 className="workspace-title">{subject.title}</h2>
          <p className="workspace-meta">
            Semester {semesterRoman} · {subject.credits} Credits
            {subject.theoryMarks ? ` · Theory: ${subject.theoryMarks}` : ''}
            {subject.practicalMarks ? ` · Practical: ${subject.practicalMarks}` : ''}
          </p>
        </div>

        {/* Top-Right Corner: Official CCSU Syllabus Download ONLY */}
        <a
          href={subject.syllabusPdf}
          download={`${subject.code.replace(/\s+/g, '_')}_CCSU_Syllabus.pdf`}
          className="download-syllabus-btn"
        >
          <Download size={16} />
          Download Syllabus
        </a>
      </div>

      <div className="tabs-bar" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'videos'}
          className={`tab-btn ${activeTab === 'videos' ? 'active' : ''}`}
          onClick={() => setActiveTab('videos')}
        >
          <PlayCircle size={16} /> Videos
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'notes'}
          className={`tab-btn ${activeTab === 'notes' ? 'active' : ''}`}
          onClick={() => setActiveTab('notes')}
        >
          <BookOpen size={16} /> End-Sem Notes
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'papers'}
          className={`tab-btn ${activeTab === 'papers' ? 'active' : ''}`}
          onClick={() => setActiveTab('papers')}
        >
          <FileText size={16} /> Model Papers
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'guide'}
          className={`tab-btn ${activeTab === 'guide' ? 'active' : ''}`}
          onClick={() => setActiveTab('guide')}
        >
          <Compass size={16} /> Exam Guide
        </button>
      </div>

      {activeTab === 'videos' && (
        <div className="panel-card">
          {activeVideo ? (
            <>
              {subject.videos.length > 1 && (
                <div className="video-list">
                  {subject.videos.map((v, i) => (
                    <button
                      key={v.embedUrl}
                      type="button"
                      className={`pill-btn ${i === activeVideoIdx ? 'active' : ''}`}
                      onClick={() => setActiveVideoIdx(i)}
                    >
                      {v.title}
                    </button>
                  ))}
                </div>
              )}
              <div className="video-frame-wrap">
                <iframe
                  src={activeVideo.embedUrl}
                  title={activeVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <div>
                  <strong style={{ fontSize: '0.95rem' }}>{activeVideo.title}</strong>
                  <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                    By {activeVideo.creator}
                    {activeVideo.note ? ` · ${activeVideo.note}` : ''}
                  </div>
                </div>
                <a
                  href={ytSearchUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="pill-btn"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  More Topic Lectures <ExternalLink size={13} />
                </a>
              </div>
            </>
          ) : (
            <div style={{ padding: '12px 0' }}>
              <h3 style={{ margin: '0 0 6px', fontSize: '1.05rem' }}>
                Recommended Video Lectures
              </h3>
              <p style={{ margin: '0 0 14px', fontSize: '0.88rem', color: 'var(--ink-muted)' }}>
                Curated topic search for <strong>{subject.title}</strong> aligned with CCSU NEP syllabus:
              </p>
              <a
                href={ytSearchUrl}
                target="_blank"
                rel="noreferrer"
                className="download-syllabus-btn"
              >
                <PlayCircle size={16} /> Find Lectures on YouTube
              </a>
            </div>
          )}
        </div>
      )}

      {activeTab === 'notes' && (
        <div style={{ display: 'grid', gap: '18px' }}>
          {subject.noteDocs && subject.noteDocs.length > 0 && (
            <div className="panel-card">
              <h3 style={{ margin: '0 0 12px', fontSize: '1.05rem' }}>
                In-Site End-Sem Notes Reader
              </h3>
              <PdfCanvasViewer docs={subject.noteDocs} />
            </div>
          )}

          <div className="panel-card">
            <h3 style={{ margin: '0 0 12px', fontSize: '1.05rem' }}>
              High-Yield Unit Summary (Exam Point of View)
            </h3>
            <div className="units-list">
              {subject.unitNotes.map((u) => (
                <div key={u.unit} className="unit-box">
                  <h4>{u.unit}</h4>
                  <p>{u.topics}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'papers' && (
        <div style={{ display: 'grid', gap: '18px' }}>
          {subject.modelPaperDocs && subject.modelPaperDocs.length > 0 && (
            <div className="panel-card">
              <h3 style={{ margin: '0 0 12px', fontSize: '1.05rem' }}>
                CCSU Model Papers (Read-Only Inside Portal)
              </h3>
              <PdfCanvasViewer docs={subject.modelPaperDocs} />
            </div>
          )}

          <div className="panel-card">
            <h3 style={{ margin: '0 0 10px', fontSize: '1.05rem' }}>
              Expected End-Semester Questions
            </h3>
            <ol style={{ margin: 0, paddingLeft: '20px', display: 'grid', gap: '8px', fontSize: '0.9rem' }}>
              {subject.expectedQuestions.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ol>
          </div>
        </div>
      )}

      {activeTab === 'guide' && (
        <div className="panel-card" style={{ display: 'grid', gap: '18px' }}>
          <div>
            <h3 style={{ margin: '0 0 8px', fontSize: '1.05rem' }}>
              CCSU NEP End-Semester Paper Pattern (75 Marks)
            </h3>
            <div className="units-list">
              <div className="unit-box">
                <h4>Section A — Very Short Answer (5 × 3 = 15 Marks)</h4>
                <p>All 5 questions compulsory. Write crisp definitions, formulas, or 4–6 lines with a small diagram.</p>
              </div>
              <div className="unit-box">
                <h4>Section B — Short Answer (2 out of 3 × 7.5 = 15 Marks)</h4>
                <p>Attempt any 2 out of 3 questions. Include examples, tables, or step-by-step derivations.</p>
              </div>
              <div className="unit-box">
                <h4>Section C — Detailed / Long Answer (3 out of 5 × 15 = 45 Marks)</h4>
                <p>Attempt any 3 out of 5 questions. Full diagrams, algorithms, numericals, and structured subheadings.</p>
              </div>
            </div>
          </div>

          <div>
            <h3 style={{ margin: '0 0 8px', fontSize: '1.05rem' }}>Exam Strategy</h3>
            <ul style={{ margin: 0, paddingLeft: '20px', display: 'grid', gap: '6px', fontSize: '0.9rem', color: 'var(--ink-muted)' }}>
              {subject.examTips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
