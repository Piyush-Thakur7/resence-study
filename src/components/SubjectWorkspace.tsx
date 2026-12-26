import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Bookmark,
  BookOpen,
  Check,
  CheckSquare,
  Code2,
  Compass,
  Copy,
  ExternalLink,
  Eye,
  FileText,
  Info,
  Layers,
  Maximize2,
  Minimize2,
  Play,
  PlayCircle,
  Share2,
  X,
  Zap,
} from 'lucide-react';
import type { SubjectItem } from '../data/syllabus';
import { PdfCanvasViewer } from './PdfCanvasViewer';
import { FlashcardDeck } from './FlashcardDeck';
import { MockTestPanel } from './MockTestPanel';
import { ExamRescuePanel } from './ExamRescuePanel';
import { CProgramsPanel } from './CProgramsPanel';
import { FlowchartDiagram } from './FlowchartDiagram';
import { UNIT2_LESSON_FLOWCHARTS } from '../data/cPrograms';
import { getSubjectFlashcards } from '../data/allFlashcards';
import { getSubjectVideos } from '../data/subjectVideos';
import {
  getVideoThumbnailUrl,
  getWebpThumbnailUrl,
  withAutoplay,
} from '../data/videoThumbnails';
import { getExamFormat } from '../lib/examFormat';
import { getObjectiveMockBank } from '../lib/objectiveBanks';
import {
  addStudySeconds,
  getBookmarkedSubjectIds,
  recordPdfProgress,
  recordVideoWatch,
  setBookmarkedSubjectIds,
  toggleBookmarkedSubject,
} from '../lib/studyProgress';
import { trackEvent } from '../lib/analytics';
import { useToast } from './ToastProvider';
import type { LucideIcon } from 'lucide-react';

export type TabKey = 'videos' | 'notes' | 'papers' | 'guide' | 'flashcards' | 'mock' | 'mcq' | 'programs';

interface SubjectWorkspaceProps {
  subject: SubjectItem;
  semesterRoman: string;
  activeTab: TabKey;
  onTabChange: (tab: TabKey) => void;
  onBack: () => void;
  onOpenExamPattern?: () => void;
}

export function SubjectWorkspace({
  subject,
  semesterRoman,
  activeTab,
  onTabChange,
  onBack,
  onOpenExamPattern,
}: SubjectWorkspaceProps) {
  const { showToast } = useToast();
  const [selectedVideoIdx, setSelectedVideoIdx] = useState<number | null>(null);
  const [videoFullscreen, setVideoFullscreen] = useState(false);
  const [syllabusModalOpen, setSyllabusModalOpen] = useState(false);
  const [failedThumbs, setFailedThumbs] = useState<Record<string, boolean>>({});
  const [copiedLink, setCopiedLink] = useState(false);
  const [bookmarked, setBookmarked] = useState<boolean>(() =>
    getBookmarkedSubjectIds().includes(subject.id)
  );
  const subjectIdRef = useRef(subject.id);
  const playerBoxRef = useRef<HTMLDivElement | null>(null);

  // Reset player & modal when switching subjects
  useEffect(() => {
    subjectIdRef.current = subject.id;
    setSelectedVideoIdx(null);
    setVideoFullscreen(false);
    setSyllabusModalOpen(false);
    setFailedThumbs({});
    setBookmarked(getBookmarkedSubjectIds().includes(subject.id));
  }, [subject.id]);

  const handleToggleBookmark = () => {
    const targetId = subject.id;
    const prevIds = getBookmarkedSubjectIds();
    const { bookmarked: nowBookmarked } = toggleBookmarkedSubject(targetId);
    setBookmarked(nowBookmarked);
    showToast({
      title: nowBookmarked ? 'Saved to bookmarks' : 'Removed from bookmarks',
      description: `${subject.code} · ${subject.title}`,
      tone: nowBookmarked ? 'success' : 'info',
      action: {
        label: 'Undo',
        onClick: () => {
          setBookmarkedSubjectIds(prevIds);
          if (subjectIdRef.current === targetId) {
            setBookmarked(prevIds.includes(targetId));
          }
        },
      },
    });
  };

  const handlePlayVideo = (idx: number) => {
    setSelectedVideoIdx(idx);
    recordVideoWatch(subject.id);
    const v = videos[idx];
    trackEvent('video_play', {
      label: v ? `${subject.code} · ${v.title}` : subject.title,
      subjectCode: subject.code,
      semester: subject.semester,
    });
    requestAnimationFrame(() =>
      playerBoxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    );
  };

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

  // Active visibility-aware study timer: counts real study time in 15s ticks
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        addStudySeconds(subject.id, 15);
      }
    }, 15000);
    return () => window.clearInterval(timer);
  }, [subject.id]);

  const flashcards = getSubjectFlashcards(subject);
  const videos = getSubjectVideos(subject);
  const examFormat = getExamFormat(subject);
  const isObjective = examFormat === 'objective-mcq';
  const isPracticalOnly = examFormat === 'practical-project';
  // Theory (75M descriptive) subjects keep deep Notes + Model Papers primary; objective/OMR subjects are MCQ-first.
  const mockQuestions = isObjective ? getObjectiveMockBank(subject.id) ?? [] : [];
  const hasFlashcards = Boolean(flashcards && flashcards.length > 0);
  const hasMock = mockQuestions.length > 0;
  const hasCPrograms = subject.id === 'bca-1004t';
  const defaultTab: TabKey = isObjective && hasMock ? 'mock' : 'notes';

  let effectiveTab: TabKey = activeTab;
  if (effectiveTab === 'mcq') effectiveTab = hasMock ? 'mock' : defaultTab;
  if (effectiveTab === 'flashcards' && !hasFlashcards) effectiveTab = defaultTab;
  if (effectiveTab === 'mock' && !hasMock) effectiveTab = defaultTab;
  if (effectiveTab === 'programs' && !hasCPrograms) effectiveTab = defaultTab;

  const tabDefs: { key: TabKey; label: string; short: string; icon: LucideIcon; show: boolean }[] = isObjective
    ? [
        { key: 'mock', label: `${mockQuestions.length}Q MCQ & 40-Q Mock`, short: 'MCQ', icon: CheckSquare, show: hasMock },
        { key: 'notes', label: 'Quick Fact Notes', short: 'Notes', icon: BookOpen, show: true },
        { key: 'videos', label: 'Videos', short: 'Videos', icon: PlayCircle, show: true },
        { key: 'papers', label: 'Model Papers', short: 'Papers', icon: FileText, show: true },
        { key: 'guide', label: 'Exam Guide', short: 'Guide', icon: Compass, show: true },
        { key: 'flashcards', label: 'Flashcards', short: 'Cards', icon: Layers, show: hasFlashcards },
      ]
    : [
        { key: 'notes', label: 'End-Sem Notes', short: 'Notes', icon: BookOpen, show: true },
        { key: 'programs', label: 'C Programs (20)', short: 'C Code', icon: Code2, show: hasCPrograms },
        { key: 'papers', label: 'Model Papers', short: 'Papers', icon: FileText, show: true },
        { key: 'videos', label: 'Videos', short: 'Videos', icon: PlayCircle, show: true },
        { key: 'guide', label: 'Exam Guide', short: 'Guide', icon: Compass, show: true },
        { key: 'flashcards', label: '3D Flashcards', short: 'Cards', icon: Layers, show: hasFlashcards },
      ];
  const visibleTabs = tabDefs.filter((t) => t.show);

  const activeVideo =
    selectedVideoIdx !== null ? videos[selectedVideoIdx] ?? null : null;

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

        {/* Top-Right Actions: Exam Rescue + Bookmark + Share + View Syllabus */}
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`pill-btn ${effectiveTab === 'guide' ? 'active' : ''}`}
            onClick={() => onTabChange('guide')}
            title="Kal Exam Hai? Time-boxed Exam Rescue sprint"
          >
            <Zap size={14} /> Exam Rescue
          </button>
          <button
            type="button"
            className={`icon-btn ${bookmarked ? 'rs-bookmark-active' : ''}`}
            title={bookmarked ? 'Remove bookmark' : 'Bookmark subject'}
            aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark subject'}
            aria-pressed={bookmarked}
            onClick={handleToggleBookmark}
          >
            <Bookmark size={15} fill={bookmarked ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            className="icon-btn"
            title="Copy direct share link"
            aria-label="Copy link to this subject"
            onClick={async () => {
              const url = window.location.href;
              try {
                await navigator.clipboard.writeText(url);
                setCopiedLink(true);
                showToast({
                  title: 'Subject link copied',
                  description: `${subject.code} · ${subject.title}`,
                  tone: 'success',
                });
                window.setTimeout(() => setCopiedLink(false), 2200);
              } catch {
                window.prompt('Copy link:', url);
              }
            }}
          >
            {copiedLink ? <Check size={15} /> : <Copy size={15} />}
          </button>
          <button
            type="button"
            className="icon-btn"
            title="Share on WhatsApp"
            aria-label="Share this subject on WhatsApp"
            onClick={() => {
              const msg = `${subject.code} · ${subject.title} (Sem ${semesterRoman}) — Notes, Solved Model Papers & Videos on Resence Study:\n${window.location.href}`;
              window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
            }}
          >
            <Share2 size={15} />
          </button>
          <button
            type="button"
            className="download-syllabus-btn"
            onClick={() => {
              setSyllabusModalOpen(true);
              trackEvent('pdf_open', {
                label: `${subject.code} Syllabus`,
                subjectCode: subject.code,
                semester: subject.semester,
                path: subject.syllabusPdf,
              });
            }}
          >
            <Eye size={16} />
            View Syllabus
          </button>
        </div>
      </div>

      <div className="tabs-bar" role="tablist">
        {visibleTabs.map((t) => {
          const TabIcon = t.icon;
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={effectiveTab === t.key}
              className={`tab-btn ${effectiveTab === t.key ? 'active' : ''}`}
              onClick={() => {
                onTabChange(t.key);
                trackEvent('tab_switch', {
                  label: `${subject.code} · ${t.label}`,
                  subjectCode: subject.code,
                  semester: subject.semester,
                });
              }}
            >
              <TabIcon size={16} /> {t.label}
            </button>
          );
        })}
      </div>

      {effectiveTab === 'videos' && (
        <div className="panel-card">
          {activeVideo && (
            <div
              ref={playerBoxRef}
              className={`video-player-box ${videoFullscreen ? 'fullscreen' : ''}`}
            >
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
                  src={withAutoplay(activeVideo.embedUrl)}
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
            {videos.map((v, idx) => {
              const thumbUrl = getVideoThumbnailUrl(v.embedUrl, v.thumbnailUrl);
              const webpThumbUrl = getWebpThumbnailUrl(thumbUrl);
              const isPlaying = selectedVideoIdx === idx;
              return (
                <div
                  key={`${v.embedUrl}-${idx}`}
                  className={`video-card ${isPlaying ? 'playing' : ''}`}
                >
                  <button
                    type="button"
                    className="video-thumb-btn"
                    onClick={() => handlePlayVideo(idx)}
                    aria-label={`Watch ${v.title} inside portal`}
                  >
                    {thumbUrl && !failedThumbs[thumbUrl] ? (
                      <picture>
                        {webpThumbUrl && <source srcSet={webpThumbUrl} type="image/webp" />}
                        <img
                          src={thumbUrl}
                          alt={v.title}
                          width={480}
                          height={270}
                          loading="lazy"
                          decoding="async"
                          onError={() =>
                            setFailedThumbs((prev) => ({ ...prev, [thumbUrl]: true }))
                          }
                        />
                      </picture>
                    ) : (
                      <div className="video-thumb-fallback">
                        <span className="video-thumb-code">{subject.code}</span>
                        <span className="video-thumb-label">{v.videoType}</span>
                      </div>
                    )}
                    <span className="video-thumb-scrim" aria-hidden="true" />
                    <span
                      className={`video-thumb-play ${isPlaying ? 'playing' : ''}`}
                      aria-hidden="true"
                    >
                      <Play size={18} fill="currentColor" />
                    </span>
                    <span className={`video-thumb-pill ${isPlaying ? 'playing' : ''}`}>
                      {isPlaying
                        ? 'Playing'
                        : v.videoType === 'One-Shot'
                        ? 'One-Shot'
                        : 'Playlist'}
                    </span>
                  </button>

                  <div className="video-card-info">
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
                    onClick={() => handlePlayVideo(idx)}
                  >
                    <PlayCircle size={15} />
                    {isPlaying ? 'Playing Above' : 'Watch Inside Portal'}
                  </button>
                </div>
              );
            })}

            {/* Whole-Syllabus One-Shot Search Card */}
            <div className="video-card">
              <a
                href={ytWholeSearchUrl}
                target="_blank"
                rel="noreferrer"
                className="video-thumb-btn video-thumb-search"
                aria-label={`${subject.title} — Complete One-Shot Lectures`}
              >
                <div className="video-thumb-fallback">
                  <span className="video-thumb-code">{subject.code}</span>
                  <span className="video-thumb-label">One-Shot Search</span>
                </div>
                <span className="video-thumb-scrim" aria-hidden="true" />
                <span className="video-thumb-play" aria-hidden="true">
                  <Play size={16} fill="currentColor" />
                </span>
                <span className="video-thumb-pill">
                  <ExternalLink size={10} /> YouTube
                </span>
              </a>

              <div className="video-card-info">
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
              const shortUnitTag = u.unit.split('·')[0].trim();
              return (
                <div key={u.unit} className="video-card">
                  <a
                    href={unitSearchUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="video-thumb-btn video-thumb-search"
                    aria-label={`${u.unit} YouTube lectures`}
                  >
                    <div className="video-thumb-fallback">
                      <span className="video-thumb-code">{subject.code}</span>
                      <span className="video-thumb-label">{shortUnitTag}</span>
                    </div>
                    <span className="video-thumb-scrim" aria-hidden="true" />
                    <span className="video-thumb-play" aria-hidden="true">
                      <Play size={16} fill="currentColor" />
                    </span>
                    <span className="video-thumb-pill">
                      <ExternalLink size={10} /> Unit
                    </span>
                  </a>

                  <div className="video-card-info">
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
          {subject.syllabusStatus === 'pending-official-detail' && (
            <div className="panel-card sem5-meta-card">
              <div className="sem5-meta-head">
                <div>
                  <span className="eyebrow">Official CCSU NEP Course Structure (Table-X)</span>
                  <h3 style={{ margin: '4px 0 0', fontSize: '1.08rem' }}>
                    Verified Course Details — {subject.code}
                  </h3>
                </div>
                <button
                  type="button"
                  className="pill-btn"
                  onClick={() => setSyllabusModalOpen(true)}
                >
                  <Eye size={13} /> Inspect Official Table-X PDF
                </button>
              </div>

              <dl className="sem5-meta-grid">
                <div>
                  <dt>Course Code</dt>
                  <dd>
                    {subject.code}
                    {subject.practicalCode ? ` / ${subject.practicalCode}` : ''}
                  </dd>
                </div>
                <div>
                  <dt>Course Title</dt>
                  <dd>{subject.title}</dd>
                </div>
                <div>
                  <dt>Course Type &amp; Group</dt>
                  <dd>{subject.courseType}</dd>
                </div>
                <div>
                  <dt>Theory / Practical (L+T · P)</dt>
                  <dd>{subject.ltp ?? 'Refer to Table-X'}</dd>
                </div>
                <div>
                  <dt>Credits</dt>
                  <dd>{subject.credits} Credits</dd>
                </div>
                <div>
                  <dt>Assessment</dt>
                  <dd>
                    {[
                      subject.theoryMarks ? `Theory: ${subject.theoryMarks}` : '',
                      subject.practicalMarks ? `Practical: ${subject.practicalMarks}` : '',
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </dd>
                </div>
              </dl>

              <div className="sem5-pending-banner" role="status">
                <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <strong>Detailed syllabus pending official verification</strong>
                  <p>
                    {subject.syllabusOfficialNote ??
                      'The official CCSU NEP document currently lists course titles, hours, and credits only. Unit-wise official descriptions have not yet been published or verified; no unverified topics are labelled as official.'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {subject.noteDocs && subject.noteDocs.length > 0 && (
            <div className="panel-card">
              <h3 style={{ margin: '0 0 12px', fontSize: '1.05rem' }}>
                In-Site End-Sem Notes Reader
              </h3>
              <PdfCanvasViewer
                docs={subject.noteDocs}
                allowDownload={false}
                onPageProgress={(pageNum, numPages) =>
                  recordPdfProgress(subject.id, 'notes', pageNum, numPages)
                }
              />
            </div>
          )}

          <div className="panel-card">
            <h3 style={{ margin: '0 0 12px', fontSize: '1.05rem' }}>
              {subject.syllabusStatus === 'pending-official-detail'
                ? 'Verified Official Summary'
                : 'High-Yield Unit Summary (Exam Point of View)'}
            </h3>
            <div className="units-list">
              {subject.unitNotes.map((u) => {
                const isBca1004Unit2 =
                  subject.id === 'bca-1004t' && u.unit.startsWith('Unit II');
                return (
                  <div key={u.unit} className="unit-box">
                    <h4>{u.unit}</h4>
                    <p>{u.topics}</p>

                    {isBca1004Unit2 && (
                      <div className="u2-flow-section">
                        <div className="u2-flow-head">
                          <div>
                            <span className="eyebrow">Embedded Lesson Diagrams · Same Page</span>
                            <h5 style={{ margin: '3px 0 0', fontSize: '0.96rem' }}>
                              Core Control-Structure Flowcharts (Sequence, Selection, Repetition &amp; Nesting)
                            </h5>
                          </div>
                          <button
                            type="button"
                            className="pill-btn active"
                            onClick={() => onTabChange('programs')}
                          >
                            <Code2 size={13} /> Open 20 C Programs &amp; Flowcharts →
                          </button>
                        </div>

                        <div className="u2-flow-grid">
                          {UNIT2_LESSON_FLOWCHARTS.map((item) => (
                            <div key={item.id} className="u2-flow-item">
                              <div className="u2-flow-copy">
                                <span className="type-badge">{item.tag}</span>
                                <p>{item.summary}</p>
                                <ol className="u2-mini-algo">
                                  {item.algorithm.map((step, i) => (
                                    <li key={i}>{step}</li>
                                  ))}
                                </ol>
                              </div>
                              <FlowchartDiagram spec={item.spec} compact />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {subject.supplementaryOutline && (
            <div className="panel-card sem5-supp-card">
              <div className="sem5-supp-head">
                <div>
                  <span className="sem5-supp-badge">
                    <Info size={12} /> Supplementary · Not Official CCSU Syllabus
                  </span>
                  <h3 style={{ margin: '6px 0 2px', fontSize: '1.05rem' }}>
                    Additional learning outline
                  </h3>
                  <p className="sem5-supp-source">
                    Source: {subject.supplementaryOutline.source}
                  </p>
                </div>
              </div>
              <div className="units-list">
                {subject.supplementaryOutline.units.map((u) => (
                  <div key={u.unit} className="unit-box">
                    <h4>{u.unit}</h4>
                    <p>{u.topics}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {effectiveTab === 'programs' && hasCPrograms && <CProgramsPanel />}

      {effectiveTab === 'papers' && (
        <div style={{ display: 'grid', gap: '18px' }}>
          {subject.modelPaperDocs && subject.modelPaperDocs.length > 0 && (
            <div className="panel-card">
              <h3 style={{ margin: '0 0 12px', fontSize: '1.05rem' }}>
                CCSU Solved Model Papers &amp; Question Bank
              </h3>
              <PdfCanvasViewer
                docs={subject.modelPaperDocs}
                allowDownload={true}
                downloadFileName={`${subject.code.replace(/\s+/g, '_')}_Model_Paper.pdf`}
                onPageProgress={(pageNum, numPages) =>
                  recordPdfProgress(subject.id, 'papers', pageNum, numPages)
                }
              />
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

      {effectiveTab === 'mock' && hasMock && (
        <MockTestPanel
          subjectId={subject.id}
          subjectTitle={subject.title}
          questions={mockQuestions}
        />
      )}

      {effectiveTab === 'guide' && (
        <div style={{ display: 'grid', gap: '18px' }}>
          <div className="panel-card">
            <ExamRescuePanel
              subject={subject}
              semesterRoman={semesterRoman}
              examFormat={examFormat}
              hasFlashcards={hasFlashcards}
              hasMock={hasMock}
              onJumpTab={(t) => onTabChange(t)}
            />
          </div>

          <div className="panel-card" style={{ display: 'grid', gap: '18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap' }}>
            <div>
              <h3 style={{ margin: '0 0 4px', fontSize: '1.05rem' }}>
                {subject.code} Personalized Exam Blueprint
              </h3>
              <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                Tailored to {subject.title} · {subject.credits} Credits ({subject.courseType})
              </p>
            </div>
            {onOpenExamPattern && (
              <button type="button" className="pill-btn" onClick={onOpenExamPattern}>
                Full CCSU Exam Pattern →
              </button>
            )}
          </div>

          <div className="units-list">
            <div className="unit-box">
              <h4>Assessment Structure</h4>
              <p>
                {isObjective
                  ? `Objective OMR MCQ evaluation (${subject.theoryMarks ?? '100 Marks'}). Focus on rapid conceptual recall, definitions, and statutory dates across all units.`
                  : isPracticalOnly
                  ? `Practical / Viva / Project evaluation (${subject.practicalMarks ?? subject.theoryMarks ?? '100 Marks'}). Focus on clean lab record, working execution, and viva defence.`
                  : `Descriptive Theory paper (${subject.theoryMarks ?? '75 Ext + 25 Int'})${
                      subject.practicalMarks ? ` paired with Practical (${subject.practicalMarks})` : ''
                    }. Standard CCSU Sections A, B, and C apply.`}
              </p>
            </div>
            {subject.unitNotes.map((u, idx) => (
              <div key={u.unit} className="unit-box">
                <h4>
                  {u.unit} · {idx < 2 ? 'Core High-Yield Block' : 'Application & Scoring Block'}
                </h4>
                <p>{u.topics}</p>
              </div>
            ))}
          </div>

          <div>
            <h3 style={{ margin: '0 0 8px', fontSize: '1.05rem' }}>
              Most Expected Questions for {subject.code}
            </h3>
            <ol style={{ margin: 0, paddingLeft: '20px', display: 'grid', gap: '6px', fontSize: '0.9rem' }}>
              {subject.expectedQuestions.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ol>
          </div>

          <div>
            <h3 style={{ margin: '0 0 8px', fontSize: '1.05rem' }}>Scoring Strategy</h3>
            <ul style={{ margin: 0, paddingLeft: '20px', display: 'grid', gap: '6px', fontSize: '0.9rem', color: 'var(--ink-muted)' }}>
              {subject.examTips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </div>
          </div>
        </div>
      )}

      {/* Mobile Sticky Bottom Tab Bar */}
      <nav className="mobile-bottom-nav" aria-label="Subject Sections">
        {visibleTabs.map((t) => {
          const TabIcon = t.icon;
          return (
            <button
              key={t.key}
              type="button"
              className={`mobile-nav-item ${effectiveTab === t.key ? 'active' : ''}`}
              onClick={() => {
                onTabChange(t.key);
                trackEvent('tab_switch', {
                  label: `${subject.code} · ${t.label}`,
                  subjectCode: subject.code,
                  semester: subject.semester,
                });
              }}
            >
              <TabIcon size={18} />
              <span>{t.short}</span>
            </button>
          );
        })}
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
