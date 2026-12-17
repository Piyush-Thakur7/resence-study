import { useEffect, useRef, useState } from 'react';
import { Bell, BookOpen, FileArchive, GraduationCap, X } from 'lucide-react';
import type { StudyStats } from '../lib/studyProgress';

function computeActivityPct(stats: StudyStats): number {
  return Math.min(
    100,
    stats.subjectsExplored * 12 + stats.flashcardsMastered * 4 + stats.mocksCompleted * 15
  );
}

/** Compact sidebar footer widget: thin progress bar + 3 mini metrics. */
export function SidebarProgressCard({ stats }: { stats: StudyStats }) {
  const pct = computeActivityPct(stats);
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
        <div className="side-progress-fill" style={{ width: `${Math.max(pct, 4)}%` }} />
      </div>
      <div className="side-progress-metrics">
        <div>
          <strong>{stats.subjectsExplored}</strong>
          <span>Subjects</span>
        </div>
        <div>
          <strong>{stats.flashcardsMastered}</strong>
          <span>Cards</span>
        </div>
        <div>
          <strong>{stats.mocksCompleted}</strong>
          <span>Mocks</span>
        </div>
      </div>
    </div>
  );
}

interface UpdatesPopoverProps {
  onOpenPyqs: () => void;
  onOpenAbout: () => void;
}

/** Bell button + floating frosted popover so announcements don't eat page space. */
export function UpdatesPopover({ onOpenPyqs, onOpenAbout }: UpdatesPopoverProps) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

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
        aria-label="Updates"
        aria-expanded={open}
        title="Updates"
        onClick={() => setOpen((o) => !o)}
      >
        <Bell size={15} />
        <span className="updates-dot" aria-hidden="true" />
      </button>

      {open && (
        <div className="updates-popover" role="dialog" aria-label="Updates and featured resources">
          <div className="updates-head">
            <strong>Updates</strong>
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
              onOpenPyqs();
            }}
          >
            <span className="updates-icon sky">
              <FileArchive size={14} />
            </span>
            <span>
              <strong>PYQ Archive</strong>
              <small>Verified official CCSU papers, kept separate from model papers.</small>
            </span>
          </button>
          <div className="updates-item static">
            <span className="updates-icon mint">
              <BookOpen size={14} />
            </span>
            <span>
              <strong>Multi-page Notes &amp; B&amp;W Model Papers</strong>
              <small>Unit-wise notes and solved CCSU-format papers rolling out semester by semester.</small>
            </span>
          </div>
          <button
            type="button"
            className="updates-item"
            onClick={() => {
              setOpen(false);
              onOpenAbout();
            }}
          >
            <span className="updates-icon butter">
              <GraduationCap size={14} />
            </span>
            <span>
              <strong>NEP 2020 4-Year Guide</strong>
              <small>Exit milestones and platform contributors.</small>
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
