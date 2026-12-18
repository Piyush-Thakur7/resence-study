import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Brain,
  FileText,
  Layers,
  PlayCircle,
  ShieldCheck,
} from 'lucide-react';
import { ResenceLogo } from './ResenceLogo';
import type { User } from 'firebase/auth';
import {
  isFirebaseConfigured,
  saveUserProfile,
  signInWithGithub,
  signInWithGoogle,
  signOutUser,
  type DegreeKey,
  type UserProfile,
} from '../lib/firebase';
import { SPECIALIZATION_LABELS, type HonoursTrackKey, type SpecializationKey } from '../data/syllabus';
import { BBA_SPECIALIZATION_LABELS } from '../data/bbaSyllabus';

interface LoginGateProps {
  onGuestContinue: () => void;
  externalNotice?: string | null;
}

export function LoginGate({ onGuestContinue, externalNotice }: LoginGateProps) {
  const [busy, setBusy] = useState<'google' | 'github' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (provider: 'google' | 'github') => {
    setBusy(provider);
    setError(null);
    try {
      if (provider === 'google') await signInWithGoogle();
      else await signInWithGithub();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in failed. Please try again.';
      setError(msg.replace('Firebase: ', ''));
    } finally {
      setBusy(null);
    }
  };

  const [previewTab, setPreviewTab] = useState<'notes' | 'paper' | 'videos' | 'cards'>('notes');

  const previewCopy: Record<'notes' | 'paper' | 'videos' | 'cards', { tag: string; headline: string; meta: string }> = {
    notes: {
      tag: 'UNIT-WISE NOTES · PDF',
      headline: 'Every unit broken down in plain Hinglish & exam-ready diagrams',
      meta: 'Official syllabus-verified concepts, comparison tables & formulas for 122 BCA/BBA courses.',
    },
    paper: {
      tag: 'CCSU M–SERIES · SOLVED',
      headline: '12-page university booklet format — Section A (5×3), B (2×7.5), C (3×15)',
      meta: '3-page CCSU exam paper followed by full solved answer key & memory cues.',
    },
    videos: {
      tag: 'VERIFIED PLAYLISTS · IN-APP',
      headline: 'Curated YouTube lectures matched to your exact semester & units',
      meta: 'Play verified Gate Smashers, Jenny, CodeWithHarry & Dwivedi Guidance playlists inside.',
    },
    cards: {
      tag: '459+ 3D FLASHCARDS & 120Q APTITUDE',
      headline: 'Active recall decks across Sem I–VIII + randomized 40-Q mock exams',
      meta: 'Test unit-by-unit or full mixed exams with explanations revealed after submit.',
    },
  };

  const activePreview = previewCopy[previewTab];

  return (
    <div className="landing-shell">
      <div className="landing-grid">
        {/* Left: Purposeful Student-First Product Showcase */}
        <section className="landing-hero" aria-label="Resence Study overview">
          <div className="landing-topbar">
            <div className="landing-brand">
              <ResenceLogo size={32} />
              <div>
                <div className="brand-title-compact">Resence Study</div>
                <div className="landing-brand-sub">CCSU NEP Academic Workspace · BCA &amp; BBA</div>
              </div>
            </div>
            <span className="landing-edition-pill">2025–26 &amp; 2026–27 NEP</span>
          </div>

          <h1 className="landing-title">
            End-semester clarity, mapped directly to your CCSU syllabus.
          </h1>
          <p className="landing-lead">
            Built for BCA &amp; BBA students under the 4-year NEP framework. Access unit-wise revision notes, CCSU-pattern solved model papers, verified lecture playlists, 3D flashcards, and randomized aptitude tests in one calm workspace.
          </p>

          <div className="landing-stats" role="list" aria-label="Platform highlights">
            <div className="landing-stat-pill" role="listitem">
              <strong>122</strong>
              <span>BCA &amp; BBA Courses (Sem I–VIII)</span>
            </div>
            <div className="landing-stat-pill" role="listitem">
              <strong>Section A·B·C</strong>
              <span>CCSU Pattern Notes &amp; M–Series</span>
            </div>
            <div className="landing-stat-pill" role="listitem">
              <strong>459+ · 120Q</strong>
              <span>3D Flashcards &amp; Aptitude Bank</span>
            </div>
          </div>

          {/* Interactive Frosted Preview Card */}
          <div className="landing-preview-card" aria-label="Interactive workspace preview">
            <div className="landing-preview-head">
              <div>
                <span className="code-badge">BCA 3002T</span>
                <strong className="landing-preview-subject">Database Management Systems</strong>
              </div>
              <span className="landing-preview-sem">Sem III · 5 Cr</span>
            </div>

            <div className="landing-preview-tabs" role="tablist" aria-label="Preview study resources">
              {(
                [
                  { id: 'notes', label: 'Notes', icon: BookOpen },
                  { id: 'paper', label: 'Model Paper', icon: FileText },
                  { id: 'videos', label: 'Videos', icon: PlayCircle },
                  { id: 'cards', label: 'Cards & Test', icon: Layers },
                ] as const
              ).map((item) => {
                const TabIcon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={previewTab === item.id}
                    className={`pill-btn ${previewTab === item.id ? 'active' : ''}`}
                    onClick={() => setPreviewTab(item.id)}
                  >
                    <TabIcon size={13} /> {item.label}
                  </button>
                );
              })}
            </div>

            <div className="landing-preview-body">
              <div className="landing-preview-kicker">{activePreview.tag}</div>
              <div className="landing-preview-title">{activePreview.headline}</div>
              <p className="landing-preview-copy">{activePreview.meta}</p>
            </div>
          </div>
        </section>

        {/* Right: Frosted Glass Sign-In & Instant Guest Access */}
        <section className="landing-auth-pane" aria-label="Sign in or browse free">
          <div className="auth-card landing-auth-card">
            <div className="auth-kicker">
              <Brain size={14} /> STUDENT ACCESS PORTAL
            </div>
            <h2 className="auth-title">Start studying now</h2>
            <p className="auth-sub">
              Sign in to lock your degree, semester &amp; specialization across devices — or open all subjects instantly as a guest.
            </p>

            <div className="auth-actions">
              {!isFirebaseConfigured ? (
                <div className="auth-notice">
                  Cloud profile sync is offline in this environment. Full notes, papers &amp; mocks are open below.
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    className="auth-btn primary"
                    disabled={busy !== null}
                    onClick={() => handleLogin('google')}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                      <path fill="#EA4335" d="M12 5c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 1.09 14.97 0 12 0 7.31 0 3.26 2.69 1.27 6.61l3.67 2.85C5.81 6.86 8.65 5 12 5z" />
                      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.7 2.87c2.16-2 3.72-4.94 3.72-8.69z" />
                      <path fill="#FBBC05" d="M4.94 14.54A7.2 7.2 0 014.56 12c0-.88.15-1.74.38-2.54L1.27 6.61A11.96 11.96 0 000 12c0 1.94.46 3.77 1.27 5.39l3.67-2.85z" />
                      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.7-2.87c-1.08.72-2.45 1.16-4.23 1.16-3.35 0-6.19-2.26-7.2-5.3l-3.67 2.85C3.26 21.31 7.31 24 12 24z" />
                    </svg>
                    <span>{busy === 'google' ? 'Connecting Google…' : 'Continue with Google'}</span>
                  </button>
                  <button
                    type="button"
                    className="auth-btn"
                    disabled={busy !== null}
                    onClick={() => handleLogin('github')}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                    </svg>
                    <span>{busy === 'github' ? 'Connecting GitHub…' : 'Continue with GitHub'}</span>
                  </button>
                </>
              )}

              <div className="landing-divider">
                <span>or explore immediately</span>
              </div>

              <button
                type="button"
                className="auth-btn landing-guest-btn"
                onClick={onGuestContinue}
              >
                <span>Browse Full Portal Free as Guest</span>
                <ArrowRight size={15} />
              </button>
            </div>

            {(error || externalNotice) && <p className="auth-error">{error || externalNotice}</p>}

            <div className="auth-footer">
              <span className="auth-sec-tag">
                <ShieldCheck size={13} /> Secured by Firebase Auth
              </span>
              <span className="auth-sec-tag">Resence · Built for CCSU Students</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

interface ProfileSetupProps {
  user: User;
  existingProfile?: UserProfile | null;
  onSaved: (profile: UserProfile) => void;
  onCancel?: () => void;
}

export function ProfileSetup({
  user,
  existingProfile,
  onSaved,
  onCancel,
}: ProfileSetupProps) {
  const [displayName, setDisplayName] = useState(
    existingProfile?.displayName || user.displayName || ''
  );
  const [degree, setDegree] = useState<DegreeKey>(existingProfile?.degree || 'bca');
  const [semester, setSemester] = useState<number>(existingProfile?.semester || 3);
  const [specialization, setSpecialization] = useState<string>(
    existingProfile?.specialization || 'group-a'
  );
  const [honoursTrack, setHonoursTrack] = useState<HonoursTrackKey>(
    (existingProfile?.honoursTrack as HonoursTrackKey) || 'honours'
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const showBcaSpec = degree === 'bca' && semester >= 3;
  const showBbaSpec = degree === 'bba' && semester >= 5;
  const showHonours = semester >= 7;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
      setError('Please enter your name.');
      return;
    }
    setSaving(true);
    setError(null);
    const now = new Date().toISOString();
    const profile: UserProfile = {
      uid: user.uid,
      displayName: displayName.trim().slice(0, 80),
      email: user.email || '',
      photoURL: user.photoURL || '',
      degree,
      semester,
      specialization:
        degree === 'bca'
          ? (['group-a', 'group-b', 'group-c'].includes(specialization)
              ? specialization
              : 'group-a')
          : Object.keys(BBA_SPECIALIZATION_LABELS).includes(specialization)
          ? specialization
          : 'finance',
      honoursTrack,
      electiveChoices: existingProfile?.electiveChoices ?? {},
      createdAt: existingProfile?.createdAt || now,
      updatedAt: now,
    };

    try {
      await saveUserProfile(profile);
      onSaved(profile);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="auth-shell">
      <form className="auth-card" style={{ maxWidth: '520px' }} onSubmit={handleSubmit}>
        <div className="auth-kicker">Student Profile</div>
        <h2 className="auth-title" style={{ fontSize: '1.75rem' }}>
          {existingProfile ? 'Update Your Study Profile' : 'Personalize Your Dashboard'}
        </h2>
        <p className="auth-sub">
          Tell us your degree and semester so your subjects, notes, and syllabus open automatically.
        </p>

        <div className="form-grid">
          <label className="form-field">
            <span>Your Name</span>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="e.g. Piyush Singh"
              maxLength={80}
              required
            />
          </label>

          <div className="form-field">
            <span>Select Degree (CCSU NEP)</span>
            <div className="pill-group">
              <button
                type="button"
                className={`pill-btn ${degree === 'bca' ? 'active' : ''}`}
                onClick={() => {
                  setDegree('bca');
                  setSpecialization('group-a');
                }}
              >
                BCA NEP
              </button>
              <button
                type="button"
                className={`pill-btn ${degree === 'bba' ? 'active' : ''}`}
                onClick={() => {
                  setDegree('bba');
                  setSpecialization('finance');
                }}
              >
                BBA NEP
              </button>
            </div>
          </div>

          <div className="form-field">
            <span>Admission Batch (Auto-selects Semester)</span>
            <div className="pill-group">
              {[
                { label: '2026–29 (1st Sem · 2026–27 Session)', sem: 1 },
                { label: '2025–28 (3rd Sem · 2025–26 Batch)', sem: 3 },
              ].map((b) => (
                <button
                  key={b.label}
                  type="button"
                  className={`pill-btn ${semester === b.sem ? 'active' : ''}`}
                  onClick={() => setSemester(b.sem)}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          <div className="form-field">
            <span>Current Semester</span>
            <div className="pill-group">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`pill-btn ${semester === s ? 'active' : ''}`}
                  onClick={() => setSemester(s)}
                >
                  Sem {s}
                </button>
              ))}
            </div>
          </div>

          {showBcaSpec && (
            <div className="form-field">
              <span>Specialization Group</span>
              <div className="pill-group">
                {(['group-a', 'group-b', ...(semester <= 4 ? ['group-c'] : [])] as SpecializationKey[]).map(
                  (sp) => (
                    <button
                      key={sp}
                      type="button"
                      className={`pill-btn ${specialization === sp ? 'active' : ''}`}
                      onClick={() => setSpecialization(sp)}
                    >
                      {SPECIALIZATION_LABELS[sp]}
                    </button>
                  )
                )}
              </div>
            </div>
          )}

          {showBbaSpec && (
            <div className="form-field">
              <span>BBA Specialization Stream</span>
              <div className="pill-group">
                {Object.entries(BBA_SPECIALIZATION_LABELS).map(([k, label]) => (
                  <button
                    key={k}
                    type="button"
                    className={`pill-btn ${specialization === k ? 'active' : ''}`}
                    onClick={() => setSpecialization(k)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {showHonours && (
            <div className="form-field">
              <span>4th Year Track</span>
              <div className="pill-group">
                <button
                  type="button"
                  className={`pill-btn ${honoursTrack === 'honours' ? 'active' : ''}`}
                  onClick={() => setHonoursTrack('honours')}
                >
                  Honours
                </button>
                <button
                  type="button"
                  className={`pill-btn ${honoursTrack === 'honours-research' ? 'active' : ''}`}
                  onClick={() => setHonoursTrack('honours-research')}
                >
                  Honours with Research
                </button>
              </div>
            </div>
          )}
        </div>

        {error && <p className="auth-error">{error}</p>}

        <div style={{ display: 'flex', gap: '10px', marginTop: '18px', justifyContent: 'space-between', flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            type="button"
            className="pill-btn"
            style={{ color: 'var(--danger, #dc2626)' }}
            disabled={saving}
            onClick={() => void signOutUser()}
          >
            Sign Out
          </button>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            {onCancel && (
              <button type="button" className="pill-btn" onClick={onCancel}>
                Cancel
              </button>
            )}
            <button type="submit" className="download-syllabus-btn" disabled={saving}>
              {saving ? 'Saving…' : 'Save & Open Dashboard'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
