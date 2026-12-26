import { useEffect, useRef, useState } from 'react';
import { Bell, BookOpen, ExternalLink, FileText, GraduationCap, Newspaper, X } from 'lucide-react';
import type { DegreeKey } from '../lib/firebase';
import { formatStudyDuration, type StudyStats } from '../lib/studyProgress';

function computeRealStudyPct(stats: StudyStats): number {
  const timePts = Math.min(40, Math.floor(stats.totalStudySeconds / 180)); // 1pt per 3m active study
  const completionPts = stats.subjectsCompleted * 15;
  const flashPts = Math.min(25, stats.flashcardsMastered * 2);
  const testPts = stats.mocksCompleted * 10;
  return Math.min(100, timePts + completionPts + flashPts + testPts);
}

/** Sidebar progress card backed strictly by active time, end-to-end reading, and evaluated mastery. */
export function SidebarProgressCard({ stats }: { stats: StudyStats }) {
  const pct = computeRealStudyPct(stats);
  return (
    <div className="side-progress" aria-label="Your study activity">
      <div className="side-progress-top">
        <span>Study Activity</span>
        <strong>{pct}%</strong>
      </div>
      <div
        className="side-progress-track"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="side-progress-fill" style={{ width: `${Math.max(pct, 2)}%` }} />
      </div>
      <div className="side-progress-metrics">
        <span title="Active study time inside notes, lectures, flashcards & tests">
          <strong>{formatStudyDuration(stats.totalStudySeconds)}</strong> time
        </span>
        <span className="side-metric-dot" aria-hidden="true">·</span>
        <span title="Subjects read through to the last page or tested end-to-end">
          <strong>{stats.subjectsCompleted}</strong> done
        </span>
        <span className="side-metric-dot" aria-hidden="true">·</span>
        <span title="Flashcards mastered and tests evaluated">
          <strong>{stats.flashcardsMastered + stats.mocksCompleted}</strong> mastered
        </span>
      </div>
    </div>
  );
}

interface UpdatesPopoverProps {
  degree: DegreeKey;
  onOpenPapers: () => void;
  onOpenExamPattern: () => void;
}

const CCSU_PORTAL_LINKS = [
  {
    label: 'CCSU Notices & Exam Schemes',
    url: 'https://www.ccsuniversity.ac.in/ccsu/notices.php',
  },
  {
    label: 'CCSU Main Portal',
    url: 'https://www.ccsuniversity.ac.in/',
  },
  {
    label: 'CCSU Exam Forms & Updates',
    url: 'https://ccsuweb.in/',
  },
];

/** Course-aware notifications + CCSU official news portal links inside an opaque frosted popover. */
export function UpdatesPopover({ degree, onOpenPapers, onOpenExamPattern }: UpdatesPopoverProps) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const degLabel = degree.toUpperCase();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousedown', onDown);
    };
  }, [open]);

  return (
    <div className="updates-wrap" ref={wrapRef}>
      <button
        type="button"
        className="icon-btn updates-bell"
        aria-label={`${degLabel} updates and CCSU news`}
        aria-expanded={open}
        title={`${degLabel} Updates & CCSU News`}
        onClick={() => setOpen((o) => !o)}
      >
        <Bell size={15} />
        <span className="updates-dot" aria-hidden="true" />
      </button>

      {open && (
        <div className="updates-popover" role="dialog" aria-label={`${degLabel} Updates and CCSU News`}>
          <div className="updates-head">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <strong>{degLabel} Circulars &amp; Updates</strong>
            </div>
            <button
              type="button"
              className="icon-btn"
              aria-label="Close updates"
              onClick={() => setOpen(false)}
            >
              <X size={14} />
            </button>
          </div>

          <button
            type="button"
            className="updates-item"
            onClick={() => {
              setOpen(false);
              onOpenPapers();
            }}
          >
            <span className="updates-icon neutral">
              <FileText size={14} />
            </span>
            <span>
              <strong>{degLabel} Solved Model Papers (Sem I–VIII)</strong>
              <small>Unit-wise notes, solved model papers, and question banks organized by semester.</small>
            </span>
          </button>

          <button
            type="button"
            className="updates-item"
            onClick={() => {
              setOpen(false);
              onOpenExamPattern();
            }}
          >
            <span className="updates-icon neutral">
              <GraduationCap size={14} />
            </span>
            <span>
              <strong>CCSU {degLabel} NEP Exam Pattern</strong>
              <small>Section A/B/C marks scheme, objective VAC rules, internal 25M &amp; passing criteria.</small>
            </span>
          </button>

          <div className="updates-item static">
            <span className="updates-icon neutral">
              <BookOpen size={14} />
            </span>
            <span>
              <strong>{degLabel} Lecture Playlists &amp; Flashcards</strong>
              <small>Subject-wise YouTube lectures, interactive 3D flashcards, and randomized mock tests.</small>
            </span>
          </div>

          <div className="updates-portal-box">
            <div className="updates-portal-head">
              <Newspaper size={13} />
              <span>CCSU Official News &amp; Scheme Portals</span>
            </div>
            <div className="updates-portal-links">
              {CCSU_PORTAL_LINKS.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="updates-portal-link"
                >
                  <span>{link.label}</span>
                  <ExternalLink size={12} />
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
