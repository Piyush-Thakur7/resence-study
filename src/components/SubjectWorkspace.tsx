import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckSquare,
  Compass,
  ExternalLink,
  Eye,
  FileText,
  Layers,
  Maximize2,
  Minimize2,
  PlayCircle,
  X,
} from 'lucide-react';
import type { SubjectItem } from '../data/syllabus';
import { PdfCanvasViewer } from './PdfCanvasViewer';
import { FlashcardDeck } from './FlashcardDeck';
import { MockTestPanel } from './MockTestPanel';
import { SEM1_FLASHCARDS } from '../data/sem1Flashcards';
import { SEM1_MOCKS } from '../data/sem1Mocks';

export type TabKey = 'videos' | 'notes' | 'papers' | 'guide' | 'flashcards' | 'mock' | 'mcq';

interface SubjectWorkspaceProps {
  subject: SubjectItem;
  semesterRoman: string;
  activeTab: TabKey;
  onTabChange: (tab: TabKey) => void;
  onBack: () => void;
}

export function SubjectWorkspace({
  subject,
  semesterRoman,
  activeTab,
  onTabChange,
  onBack,
}: SubjectWorkspaceProps) {
  const [selectedVideoIdx, setSelectedVideoIdx] = useState<number | null>(null);
  const [videoFullscreen, setVideoFullscreen] = useState(false);
  const [syllabusModalOpen, setSyllabusModalOpen] = useState(false);

  // Reset player & modal when switching subjects
  useEffect(() => {
    setSelectedVideoIdx(null);
    setVideoFullscreen(false);
    setSyllabusModalOpen(false);
  }, [subject.id]);

  // Esc closes video fullscreen or syllabus modal
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (videoFullscreen) setVideoFullscreen(false);
        else if (syllabusModalOpen) setSyllabusModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [videoFullscreen, syllabusModalOpen]);

  const flashcards = SEM1_FLASHCARDS[subject.id];
  const mockQuestions = SEM1_MOCKS[subject.id];
  const hasFlashcards = Boolean(flashcards && flashcards.length > 0);
  const hasMock = Boolean(mockQuestions && mockQuestions.length > 0);

  let effectiveTab: TabKey = activeTab;
  if (effectiveTab === 'mcq') effectiveTab = hasMock ? 'mock' : 'videos';
  if (effectiveTab === 'flashcards' && !hasFlashcards) effectiveTab = 'videos';
  if (effectiveTab === 'mock' && !hasMock) effectiveTab = 'videos';

  const activeVideo =
    selectedVideoIdx !== null ? subject.videos[selectedVideoIdx] ?? null : null;

  const ytWholeSearchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    `${subject.title} one shot full syllabus ${subject.youtubeSearchQuery}`
  )}`;

  const syllabusFileName = `${subject.code.replace(/\s+/g, '_')}_CCSU_Syllabus.pdf`;

  return (
    <section className="workspace app-fade">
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

        {/* Top-Right Corner: View Syllabus First (Download inside viewer) */}
        <button
          type="button"
          className="download-syllabus-btn"
          onClick={() => setSyllabusModalOpen(true)}
        >
          <Eye size={16} />
          View Syllabus
        </button>
      </div>

      <div className="tabs-bar" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={effectiveTab === 'videos'}
          className={`tab-btn ${effectiveTab === 'videos' ? 'active' : ''}`}
          onClick={() => onTabChange('videos')}
        >
          <PlayCircle size={16} /> Videos
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={effectiveTab === 'notes'}
          className={`tab-btn ${effectiveTab === 'notes' ? 'active' : ''}`}
          onClick={() => onTabChange('notes')}
        >
          <BookOpen size={16} /> End-Sem Notes
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={effectiveTab === 'papers'}
          className={`tab-btn ${effectiveTab === 'papers' ? 'active' : ''}`}
          onClick={() => onTabChange('papers')}
        >
          <FileText size={16} /> Model Papers
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={effectiveTab === 'guide'}
          className={`tab-btn ${effectiveTab === 'guide' ? 'active' : ''}`}
          onClick={() => onTabChange('guide')}
        >
          <Compass size={16} /> Exam Guide
        </button>
        {hasFlashcards && (
          <button
            type="button"
            role="tab"
            aria-selected={effectiveTab === 'flashcards'}
            className={`tab-btn ${effectiveTab === 'flashcards' ? 'active' : ''}`}
            onClick={() => onTabChange('flashcards')}
          >
            <Layers size={16} /> Flashcards
          </button>
        )}
        {hasMock && (
          <button
            type="button"
            role="tab"
            aria-selected={effectiveTab === 'mock'}
            className={`tab-btn ${effectiveTab === 'mock' ? 'active' : ''}`}
            onClick={() => onTabChange('mock')}
          >
            <CheckSquare size={16} /> Mock Test
          </button>
        )}
      </div>

      {effectiveTab === 'videos' && (
        <div className="panel-card">
          {activeVideo && (
            <div className={`video-player-box ${videoFullscreen ? 'fullscreen' : ''}`}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '10px',
                  marginBottom: '10px',
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <strong style={{ fontSize: '0.95rem' }}>{activeVideo.title}</strong>
                  <span style={{ marginLeft: '8px', fontSize: '0.8rem', opacity: 0.8 }}>
                    ({activeVideo.videoType} · {activeVideo.coverage})
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => setVideoFullscreen((f) => !f)}
                    title={videoFullscreen ? 'Exit Full Screen (Esc)' : 'Full Screen Video'}
                  >
                    {videoFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => {
                      setVideoFullscreen(false);
                      setSelectedVideoIdx(null);
                    }}
                    title="Close Player"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>

              <div className="video-frame-wrap">
                <iframe
                  src={activeVideo.embedUrl}
                  title={activeVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          )}

          <div style={{ marginBottom: '14px' }}>
            <h3 style={{ margin: '0 0 4px', fontSize: '1.05rem' }}>
              Syllabus-Aligned Video Lectures
            </h3>
            <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
              Videos do not auto-open. Pick a <strong>One-Shot</strong> or{' '}
              <strong>Lecture-Wise Playlist</strong> based on what you want to cover.
            </p>
          </div>

          <div className="video-cards-grid">
            {subject.videos.map((v, idx) => (
              <div key={`${v.embedUrl}-${idx}`} className="video-card">
                <div style={{ flex: '1 1 320px' }}>
                  <div className="video-badges">
                    <span
                      className={`vbadge ${
                        v.videoType === 'One-Shot' ? 'oneshot' : 'playlist'
                      }`}
                    >
                      {v.videoType}
                    </span>
                    <span className="vbadge">{v.coverage}</span>
                  </div>
                  <div style={{ fontWeight: 600, fontSize: '0.96rem' }}>{v.title}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)', marginTop: '2px' }}>
                    {v.creator} · Covers: {v.topicsCovered}
                  </div>
                </div>

                <button
                  type="button"
                  className="download-syllabus-btn"
                  style={{ padding: '8px 14px', fontSize: '0.82rem' }}
                  onClick={() => setSelectedVideoIdx(idx)}
                >
                  <PlayCircle size={15} />
                  {selectedVideoIdx === idx ? 'Playing Above' : 'Watch Inside Portal'}
                </button>
              </div>
            ))}

            {/* Whole-Syllabus One-Shot Search Card */}
            <div className="video-card">
              <div style={{ flex: '1 1 320px' }}>
                <div className="video-badges">
                  <span className="vbadge oneshot">One-Shot Search</span>
                  <span className="vbadge">Whole Syllabus</span>
                </div>
                <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>
                  {subject.title} — Complete One-Shot Lectures
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)', marginTop: '2px' }}>
                  Topic query: {subject.youtubeSearchQuery}
                </div>
              </div>
              <a
                href={ytWholeSearchUrl}
                target="_blank"
                rel="noreferrer"
                className="pill-btn"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                Open Lectures <ExternalLink size={13} />
              </a>
            </div>

            {/* Unit-Wise Coverage Cards */}
            {subject.unitNotes.map((u) => {
              const unitSearchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
                `${subject.title} ${u.unit} ${u.topics.slice(0, 70)}`
              )}`;
              return (
                <div key={u.unit} className="video-card">
                  <div style={{ flex: '1 1 320px' }}>
                    <div className="video-badges">
                      <span className="vbadge playlist">Unit-Wise Lectures</span>
                      <span className="vbadge">{u.unit}</span>
                    </div>
                    <div style={{ fontWeight: 600, fontSize: '0.94rem' }}>{u.unit}</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)', marginTop: '2px' }}>
                      Topics: {u.topics}
                    </div>
                  </div>
                  <a
                    href={unitSearchUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="pill-btn"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                  >
                    Unit Lectures <ExternalLink size={13} />
                  </a>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {effectiveTab === 'notes' && (
        <div style={{ display: 'grid', gap: '18px' }}>
          {subject.noteDocs && subject.noteDocs.length > 0 && (
            <div className="panel-card">
              <h3 style={{ margin: '0 0 12px', fontSize: '1.05rem' }}>
                In-Site End-Sem Notes Reader
              </h3>
              <PdfCanvasViewer docs={subject.noteDocs} allowDownload={false} />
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

      {effectiveTab === 'papers' && (
        <div style={{ display: 'grid', gap: '18px' }}>
          {subject.modelPaperDocs && subject.modelPaperDocs.length > 0 && (
            <div className="panel-card">
              <h3 style={{ margin: '0 0 12px', fontSize: '1.05rem' }}>
                CCSU Model Papers & Question Bank (Read-Only Inside Portal)
              </h3>
              <PdfCanvasViewer docs={subject.modelPaperDocs} allowDownload={false} />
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

      {effectiveTab === 'flashcards' && flashcards && (
        <FlashcardDeck
          subjectId={subject.id}
          subjectTitle={subject.title}
          cards={flashcards}
        />
      )}

      {effectiveTab === 'mock' && mockQuestions && (
        <MockTestPanel
          subjectId={subject.id}
          subjectTitle={subject.title}
          questions={mockQuestions}
        />
      )}

      {effectiveTab === 'guide' && (
        <div className="panel-card" style={{ display: 'grid', gap: '18px' }}>
          <div>
            <h3 style={{ margin: '0 0 8px', fontSize: '1.05rem' }}>
              {subject.id === 'bca-1006t'
                ? 'CCSU NEP External Exam Pattern (100 Marks)'
                : 'CCSU NEP End-Semester Paper Pattern (75 Marks)'}
            </h3>
            {subject.id === 'bca-1006t' ? (
              <div className="units-list">
                <div className="unit-box">
                  <h4>External Theory / Objective Assessment (100 Marks)</h4>
                  <p>As per CCSU BCA NEP syllabus, BCA 1006T is a 2-credit VAC-I course evaluated for 100 External marks. Use the Mock Test tab to drill all 4 units.</p>
                </div>
              </div>
            ) : (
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
            )}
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

      {/* Mobile Sticky Bottom Tab Bar */}
      <nav className="mobile-bottom-nav" aria-label="Subject Sections">
        <button
          type="button"
          className={`mobile-nav-item ${effectiveTab === 'videos' ? 'active' : ''}`}
          onClick={() => onTabChange('videos')}
        >
          <PlayCircle size={18} />
          <span>Videos</span>
        </button>
        <button
          type="button"
          className={`mobile-nav-item ${effectiveTab === 'notes' ? 'active' : ''}`}
          onClick={() => onTabChange('notes')}
        >
          <BookOpen size={18} />
          <span>Notes</span>
        </button>
        <button
          type="button"
          className={`mobile-nav-item ${effectiveTab === 'papers' ? 'active' : ''}`}
          onClick={() => onTabChange('papers')}
        >
          <FileText size={18} />
          <span>Papers</span>
        </button>
        <button
          type="button"
          className={`mobile-nav-item ${effectiveTab === 'guide' ? 'active' : ''}`}
          onClick={() => onTabChange('guide')}
        >
          <Compass size={18} />
          <span>Guide</span>
        </button>
        {hasFlashcards && (
          <button
            type="button"
            className={`mobile-nav-item ${effectiveTab === 'flashcards' ? 'active' : ''}`}
            onClick={() => onTabChange('flashcards')}
          >
            <Layers size={18} />
            <span>Cards</span>
          </button>
        )}
        {hasMock && (
          <button
            type="button"
            className={`mobile-nav-item ${effectiveTab === 'mock' ? 'active' : ''}`}
            onClick={() => onTabChange('mock')}
          >
            <CheckSquare size={18} />
            <span>Mock</span>
          </button>
        )}
      </nav>

      {/* View Syllabus First -> Download Inside Viewer Modal */}
      {syllabusModalOpen && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSyllabusModalOpen(false);
          }}
        >
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-label={`${subject.code} Official CCSU Syllabus`}
          >
            <div className="modal-header">
              <div>
                <strong style={{ fontSize: '1rem' }}>
                  {subject.code} — Official CCSU Syllabus
                </strong>
                <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                  {subject.semester >= 5
                    ? 'Extracted from CCSU NEP 2025–26 Official Course Structure'
                    : 'Extracted directly from CCSU NEP 2025–26 Official Syllabus PDF'}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setSyllabusModalOpen(false)}
                  aria-label="Close Syllabus Viewer"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
            <div className="modal-body">
              <PdfCanvasViewer
                docs={[{ title: `${subject.code} Syllabus`, url: subject.syllabusPdf }]}
                allowDownload={true}
                downloadFileName={syllabusFileName}
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
