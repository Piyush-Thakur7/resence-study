import {
  ArrowRight,
  Bell,
  BookOpen,
  Brain,
  Clock,
  FileArchive,
  GraduationCap,
  Layers,
  Sparkles,
} from 'lucide-react';
import type { DegreeKey } from '../lib/firebase';
import type { RecentSubject, StudyStats } from '../lib/studyProgress';

interface WelcomeHeroProps {
  greeting: string;
  firstName: string;
  trackLine: string;
  stats: StudyStats;
  onOpenPyqs: () => void;
  onOpenFlashcards: () => void;
}

export function WelcomeHero({
  greeting,
  firstName,
  trackLine,
  stats,
  onOpenPyqs,
  onOpenFlashcards,
}: WelcomeHeroProps) {
  const goalPct = Math.min(
    100,
    stats.subjectsExplored * 12 + stats.flashcardsMastered * 4 + stats.mocksCompleted * 15
  );

  return (
    <section className="hero-dashboard">
      <div className="hero-main-card">
        <div className="hero-copy">
          <span className="hero-kicker">
            <Sparkles size={12} /> CCSU NEP Study Dashboard
          </span>
          <h2 className="hero-title">
            {greeting}, {firstName}
          </h2>
          <p className="hero-sub">{trackLine}</p>
          <div className="hero-cta-row">
            <button type="button" className="hero-primary-btn" onClick={onOpenPyqs}>
              <FileArchive size={15} /> Browse PYQs &amp; Papers
            </button>
            <button type="button" className="hero-secondary-btn" onClick={onOpenFlashcards}>
              <Layers size={15} /> 3D Flashcards
            </button>
          </div>
        </div>

        {/* Custom Lightweight Editorial Illustration */}
        <div className="hero-art" aria-hidden="true">
          <svg viewBox="0 0 180 132" width="160" height="118" fill="none">
            <rect x="14" y="14" width="152" height="104" rx="16" className="art-card" />
            <rect x="26" y="28" width="66" height="10" rx="5" className="art-pill-sky" />
            <rect x="26" y="46" width="110" height="8" rx="4" className="art-line" />
            <rect x="26" y="60" width="88" height="8" rx="4" className="art-line-muted" />
            <rect x="26" y="80" width="44" height="24" rx="7" className="art-chip-mint" />
            <rect x="76" y="80" width="44" height="24" rx="7" className="art-chip-butter" />
            <circle cx="142" cy="88" r="16" className="art-badge-blush" />
            <path d="M136 88l4 4 8-8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>

      {/* Real localStorage Study Progress Widget */}
      <div className="hero-progress-card">
        <div className="progress-top">
          <span className="progress-heading">Your Study Activity</span>
          <span className="progress-badge">{goalPct}% Active</span>
        </div>

        <div className="progress-bar-track" role="progressbar" aria-valuenow={goalPct} aria-valuemin={0} aria-valuemax={100}>
          <div className="progress-bar-fill" style={{ width: `${Math.max(goalPct, 4)}%` }} />
        </div>

        <div className="progress-metrics">
          <div className="metric-box">
            <strong>{stats.subjectsExplored}</strong>
            <span>Subjects Opened</span>
          </div>
          <div className="metric-box">
            <strong>{stats.flashcardsMastered}</strong>
            <span>Cards Mastered</span>
          </div>
          <div className="metric-box">
            <strong>{stats.mocksCompleted}</strong>
            <span>Mocks Done</span>
          </div>
        </div>
      </div>
    </section>
  );
}

interface QuickAccessStripProps {
  onOpenPyqs: () => void;
  onOpenAptitude: () => void;
  onOpenFlashcards: () => void;
  onOpenAbout: () => void;
}

export function QuickAccessStrip({
  onOpenPyqs,
  onOpenAptitude,
  onOpenFlashcards,
  onOpenAbout,
}: QuickAccessStripProps) {
  return (
    <section className="quick-access-grid" aria-label="Quick Access">
      <button type="button" className="qa-tile accent-sky" onClick={onOpenPyqs}>
        <span className="qa-icon">
          <FileArchive size={17} />
        </span>
        <div>
          <strong>PYQ &amp; Paper Hub</strong>
          <span>Semester &amp; year-wise archive</span>
        </div>
      </button>

      <button type="button" className="qa-tile accent-blush" onClick={onOpenAptitude}>
        <span className="qa-icon">
          <Brain size={17} />
        </span>
        <div>
          <strong>Aptitude Hub</strong>
          <span>Quant, Logical &amp; Verbal prep</span>
        </div>
      </button>

      <button type="button" className="qa-tile accent-mint" onClick={onOpenFlashcards}>
        <span className="qa-icon">
          <Layers size={17} />
        </span>
        <div>
          <strong>3D Flashcards</strong>
          <span>Quick flip &amp; revise mode</span>
        </div>
      </button>

      <button type="button" className="qa-tile accent-butter" onClick={onOpenAbout}>
        <span className="qa-icon">
          <GraduationCap size={17} />
        </span>
        <div>
          <strong>NEP Guide &amp; About</strong>
          <span>4-year roadmap &amp; team</span>
        </div>
      </button>
    </section>
  );
}

interface RecentAndAnnouncementsProps {
  recents: RecentSubject[];
  onOpenRecent: (item: RecentSubject) => void;
  onOpenPyqs: () => void;
  onOpenAbout: () => void;
}

export function RecentAndAnnouncements({
  recents,
  onOpenRecent,
  onOpenPyqs,
  onOpenAbout,
}: RecentAndAnnouncementsProps) {
  return (
    <section className="dashboard-secondary-grid">
      {recents.length > 0 && (
        <div className="dash-panel">
          <div className="dash-panel-head">
            <span className="dash-panel-title">
              <Clock size={14} /> Recently Accessed
            </span>
          </div>
          <div className="recent-list">
            {recents.map((item) => (
              <button
                key={item.id}
                type="button"
                className="recent-chip-btn"
                onClick={() => onOpenRecent(item)}
              >
                <span className="recent-code">{item.code}</span>
                <span className="recent-name">{item.title}</span>
                <ArrowRight size={13} className="recent-arrow" />
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="dash-panel">
        <div className="dash-panel-head">
          <span className="dash-panel-title">
            <Bell size={14} /> Updates &amp; Featured Resources
          </span>
        </div>
        <div className="announcements-list">
          <button type="button" className="announce-item" onClick={onOpenPyqs}>
            <span className="announce-tag sky">New Hub</span>
            <span>Dedicated PYQ &amp; Model Paper browser with instant preview &amp; download.</span>
          </button>
          <div className="announce-item static">
            <span className="announce-tag mint">Sem 1 Upgrade</span>
            <span>
              <BookOpen size={12} style={{ verticalAlign: '-1px', marginRight: '4px' }} />
              Multi-page Unit-Wise Notes &amp; B&amp;W CCSU Solved Model Papers added for BCA Sem 1.
            </span>
          </div>
          <button type="button" className="announce-item" onClick={onOpenAbout}>
            <span className="announce-tag butter">NEP 2020</span>
            <span>4-Year BCA/BBA Exit Milestones &amp; Platform Contributors moved to About.</span>
          </button>
        </div>
      </div>
    </section>
  );
}

export function formatTrackLine(
  hasProfile: boolean,
  degree: DegreeKey,
  semRoman: string,
  profileSummary: string
): string {
  return hasProfile
    ? profileSummary
    : `${degree.toUpperCase()} NEP · Sem ${semRoman} · Curated notes, videos & papers`;
}
