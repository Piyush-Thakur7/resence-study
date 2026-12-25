import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckSquare,
  Compass,
  ExternalLink,
  FileText,
  GraduationCap,
  HardDrive,
  LogOut,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import { deleteCurrentUserAccount, getCurrentAuthUser, signOutUser } from '../lib/firebase';
import {
  clearAllOfflinePdfs,
  computeStorageSummary,
  formatBytes,
  listOfflinePdfs,
  removePdfOffline,
  savePdfOffline,
  type OfflinePdfMeta,
  type StorageSummary,
} from '../lib/offlineCache';
import { getRoleLabel, resolveUserRole } from '../lib/rbac';
import { EmptyState } from './EmptyState';
import { useToast } from './ToastProvider';

export type AboutSubTab = 'overview' | 'nep' | 'exam-pattern' | 'privacy';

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
  const { showToast } = useToast();
  const [subTab, setSubTab] = useState<AboutSubTab>(initialTab);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteMsg, setDeleteMsg] = useState<string | null>(null);
  const [offlineItems, setOfflineItems] = useState<OfflinePdfMeta[]>([]);
  const [evictedCount, setEvictedCount] = useState(0);
  const [storageInfo, setStorageInfo] = useState<StorageSummary | null>(null);
  const currentUser = getCurrentAuthUser();
  const userRole = resolveUserRole(currentUser);

  useEffect(() => {
    setSubTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (subTab !== 'privacy') return;
    let active = true;
    const refreshOffline = async () => {
      const { items, evictedCount: evicted } = await listOfflinePdfs();
      const summary = await computeStorageSummary(items);
      if (!active) return;
      setOfflineItems(items);
      if (evicted > 0) {
        setEvictedCount((prev) => Math.max(prev, evicted));
      }
      setStorageInfo(summary);
    };
    void refreshOffline();
    const onUpdate = () => void refreshOffline();
    window.addEventListener('resence-offline-updated', onUpdate);
    return () => {
      active = false;
      window.removeEventListener('resence-offline-updated', onUpdate);
    };
  }, [subTab]);

  const handleDeleteData = async () => {
    setDeleting(true);
    setDeleteMsg(null);
    try {
      await deleteCurrentUserAccount();
      setConfirmDelete(false);
      setDeleteMsg(
        currentUser
          ? 'Your cloud profile and local study data have been deleted. Signing in again will start fresh.'
          : 'Your local study progress, bookmarks, and recent searches on this browser have been cleared.'
      );
      window.setTimeout(() => {
        window.location.href = '/';
      }, 1200);
    } catch (err) {
      setDeleteMsg(err instanceof Error ? err.message : 'Unable to clear account right now.');
    } finally {
      setDeleting(false);
    }
  };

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
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'privacy'}
          className={`tab-btn ${subTab === 'privacy' ? 'active' : ''}`}
          onClick={() => setSubTab('privacy')}
        >
          <ShieldCheck size={15} /> Privacy &amp; Data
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

      {subTab === 'privacy' && (
        <div className="about-grid">
          <div className="panel-card">
            <div className="card-head-inline">
              <ShieldCheck size={18} />
              <h3>Privacy Policy &amp; Transparency</h3>
            </div>
            <div className="units-list" style={{ marginTop: '12px' }}>
              <div className="unit-box">
                <h4>1. Information We Collect</h4>
                <p>
                  If you browse as a Guest, no email or account credentials are required. If you sign in with Google or GitHub, we store only your name, email address, degree/semester selection, and login count to remember your academic dashboard across devices.
                </p>
              </div>
              <div className="unit-box">
                <h4>2. Local &amp; Synced Study Progress</h4>
                <p>
                  Your reading progress, PDF bookmarks, last-read page, flashcards mastery, Exam Rescue checkboxes, and recent searches are saved instantly in your browser so repeat loads work even in airplane mode. When signed in, a compact snapshot of your bookmarks, last-read PDF pages, and study progress also syncs privately to your own Firestore account so you can continue across devices.
                </p>
              </div>
              <div className="unit-box">
                <h4>3. Aggregated Portal Telemetry</h4>
                <p>
                  Resence Study logs basic page views, subject opens, PDF/video opens, and device type (mobile/desktop) to improve high-demand study resources and fix broken pages. We never sell student data or show third-party ad trackers.
                </p>
              </div>
            </div>
          </div>

          <div className="panel-card">
            <div className="card-head-inline">
              <HardDrive size={18} />
              <h3>Offline Saved Study Material</h3>
            </div>
            <p className="section-sub-copy" style={{ marginTop: '8px' }}>
              {storageInfo?.supported
                ? `${offlineItems.length} PDF${offlineItems.length === 1 ? '' : 's'} saved for airplane-mode reading (${formatBytes(storageInfo.savedBytes)} used${
                    storageInfo.quotaBytes ? ` of ${formatBytes(storageInfo.quotaBytes)} browser quota` : ''
                  }).`
                : 'Offline Cache Storage is unavailable in this browser or private window.'}
            </p>
            {evictedCount > 0 && (
              <div className="auth-notice" style={{ marginTop: '10px' }}>
                Your browser cleared {evictedCount} older cached PDF{evictedCount === 1 ? '' : 's'} to free device space. Re-open any subject to save it again.
              </div>
            )}

            {offlineItems.length === 0 ? (
              <div style={{ marginTop: '12px' }}>
                <EmptyState
                  icon={HardDrive}
                  title="No offline PDFs saved yet"
                  description="Open any subject's Notes or Model Papers and tap Save Offline to read without internet."
                />
              </div>
            ) : (
              <div className="rs-offline-list" style={{ marginTop: '12px' }}>
                {offlineItems.map((item) => (
                  <div key={item.url} className="rs-offline-row">
                    <div>
                      <div className="rs-offline-title">{item.title}</div>
                      <div className="rs-offline-meta">
                        {formatBytes(item.sizeBytes)} · Saved {new Date(item.savedAt).toLocaleDateString()}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="pill-btn"
                      onClick={async () => {
                        const removed = await removePdfOffline(item.url);
                        if (removed) {
                          showToast({
                            title: 'Removed offline PDF',
                            description: removed.title,
                            tone: 'info',
                            action: {
                              label: 'Undo',
                              onClick: () => {
                                void savePdfOffline(removed.url, removed.title);
                              },
                            },
                          });
                        }
                      }}
                    >
                      Remove
                    </button>
                  </div>
                ))}
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '6px' }}>
                  <button
                    type="button"
                    className="pill-btn"
                    onClick={async () => {
                      await clearAllOfflinePdfs();
                      showToast({ title: 'Cleared all offline PDFs', tone: 'info' });
                    }}
                  >
                    Clear All Offline Cache
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="panel-card">
            <div className="card-head-inline">
              <Trash2 size={18} />
              <h3>Your Data Control &amp; Account Deletion</h3>
            </div>
            <p className="section-sub-copy" style={{ marginTop: '10px' }}>
              {currentUser
                ? `Signed in as ${currentUser.email || currentUser.displayName || 'Student'} (${getRoleLabel(userRole)}). Deleting your data permanently removes your Firestore profile, synced progress, and local study data on this device.`
                : 'You are currently browsing as a Guest. You can clear all locally saved study progress, bookmarks, and history on this device anytime.'}
            </p>

            {deleteMsg && (
              <div className="auth-notice" style={{ marginTop: '12px' }}>
                {deleteMsg}
              </div>
            )}

            {!confirmDelete ? (
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '14px' }}>
                {currentUser && (
                  <button
                    type="button"
                    className="pill-btn"
                    onClick={() => void signOutUser()}
                  >
                    <LogOut size={14} /> Sign Out
                  </button>
                )}
                <button
                  type="button"
                  className="danger-btn"
                  onClick={() => setConfirmDelete(true)}
                >
                  <Trash2 size={15} />
                  {currentUser ? 'Delete My Account & Data' : 'Clear Local Study Data'}
                </button>
              </div>
            ) : (
              <div className="unit-box" style={{ marginTop: '14px', borderColor: 'rgba(220, 38, 38, 0.45)' }}>
                <h4>Confirm Permanent Deletion?</h4>
                <p style={{ marginBottom: '12px' }}>
                  This deletes your profile record and local study progress immediately. If you sign in again later, your account starts cleanly as a new student.
                </p>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="danger-btn"
                    disabled={deleting}
                    onClick={() => void handleDeleteData()}
                  >
                    <Trash2 size={14} /> {deleting ? 'Deleting…' : 'Yes, Delete Everything'}
                  </button>
                  <button
                    type="button"
                    className="pill-btn"
                    disabled={deleting}
                    onClick={() => setConfirmDelete(false)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
