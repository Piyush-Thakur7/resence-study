import { useState } from 'react';
import { BookOpen, FileText, Layers, Moon, PlayCircle, Sun } from 'lucide-react';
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
import type { ThemeMode } from '../lib/theme';
import { validateDisplayName, validateSemester } from '../lib/validation';
import { useToast } from './ToastProvider';
import { AvatarPicker } from './AvatarPicker';
import { getLocalAvatarId, saveLocalAvatarId } from '../data/avatars';

interface LoginGateProps {
  onGuestContinue: () => void;
  externalNotice?: string | null;
  theme?: ThemeMode;
  onToggleTheme?: () => void;
  onOpenPrivacy?: () => void;
}

const FEATURE_ROW = [
  { label: 'Notes', icon: BookOpen },
  { label: 'Videos', icon: PlayCircle },
  { label: 'Practice papers', icon: FileText },
  { label: 'Flashcards', icon: Layers },
] as const;

function friendlyAuthError(err: unknown): string {
  const raw = err instanceof Error ? `${err.name} ${err.message}` : String(err ?? '');
  if (/popup-closed-by-user|cancelled-popup-request/i.test(raw)) {
    return 'Sign-in was cancelled. Try again or continue as guest.';
  }
  if (/popup-blocked/i.test(raw)) {
    return 'Sign-in popup was blocked by your browser. Allow popups or continue as guest.';
  }
  if (/network-request-failed/i.test(raw)) {
    return 'Network unavailable. Check your connection and try again.';
  }
  if (/account-exists-with-different-credential/i.test(raw)) {
    return 'This email is already linked to a different sign-in method.';
  }
  return 'Could not complete sign-in right now. Try again or continue as guest.';
}

export function LoginGate({
  onGuestContinue,
  externalNotice,
  theme = 'light',
  onToggleTheme,
  onOpenPrivacy,
}: LoginGateProps) {
  const [busy, setBusy] = useState<'google' | 'github' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const currentYear = new Date().getFullYear();

  const handleLogin = async (provider: 'google' | 'github') => {
    if (busy !== null) return;
    setBusy(provider);
    setError(null);
    try {
      if (provider === 'google') await signInWithGoogle();
      else await signInWithGithub();
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      setBusy(null);
    }
  };

  const authButtonsBlock = (
    <>
      <h2 id="rs-auth-heading" className="rs-auth-heading">
        Let&apos;s get started
      </h2>
      <p className="rs-auth-sub">Sign in to save your progress across devices.</p>

      <div className="rs-auth-actions">
        {!isFirebaseConfigured ? (
          <p className="rs-auth-offline" role="status">
            Sign-in is offline right now. Continue as guest to open all study materials.
          </p>
        ) : (
          <>
            <button
              type="button"
              className="rs-btn rs-btn-google"
              disabled={busy !== null}
              onClick={() => handleLogin('google')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.7 2.87c2.16-2 3.72-4.94 3.72-8.69z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.7-2.87c-1.08.72-2.45 1.16-4.23 1.16-3.35 0-6.19-2.26-7.2-5.3l-3.67 2.85C3.26 21.31 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M4.94 14.54A7.2 7.2 0 014.56 12c0-.88.15-1.74.38-2.54L1.27 6.61A11.96 11.96 0 000 12c0 1.94.46 3.77 1.27 5.39l3.67-2.85z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 1.09 14.97 0 12 0 7.31 0 3.26 2.69 1.27 6.61l3.67 2.85C5.81 6.86 8.65 5 12 5z"
                />
              </svg>
              <span>{busy === 'google' ? 'Connecting Google…' : 'Continue with Google'}</span>
            </button>

            <button
              type="button"
              className="rs-btn rs-btn-github"
              disabled={busy !== null}
              onClick={() => handleLogin('github')}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
              </svg>
              <span>{busy === 'github' ? 'Connecting GitHub…' : 'Continue with GitHub'}</span>
            </button>
          </>
        )}

        <div className="rs-divider" aria-hidden="true">
          <span>or</span>
        </div>

        <button
          type="button"
          className="rs-btn rs-btn-guest"
          disabled={busy !== null}
          onClick={onGuestContinue}
        >
          Continue as guest
        </button>
      </div>

      {(error || externalNotice) && (
        <p className="rs-auth-error" role="alert">
          {error || externalNotice}
        </p>
      )}
    </>
  );

  return (
    <div className="rs-landing">
      <header className="rs-landing-header">
        <a href="/" className="rs-landing-brand" aria-label="Resence Study home">
          <span className="rs-logo-desktop">
            <ResenceLogo size={38} />
          </span>
          <span className="rs-logo-mobile">
            <ResenceLogo size={34} />
          </span>
          <span className="rs-landing-wordmark">Resence Study</span>
        </a>

        {onToggleTheme && (
          <button
            type="button"
            className="rs-theme-btn"
            onClick={onToggleTheme}
            aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
            title={theme === 'light' ? 'Dark mode' : 'Light mode'}
          >
            {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
          </button>
        )}
      </header>

      <main className="rs-landing-main">
        <section className="rs-landing-intro" aria-labelledby="rs-hero-heading">
          <h1 id="rs-hero-heading" className="rs-hero-title">
            Your college <em className="rs-hero-accent">companion.</em>
          </h1>
          <p className="rs-hero-sub">From your first lecture to your final exam.</p>

          <ul className="rs-feature-row" aria-label="What is inside Resence Study">
            {FEATURE_ROW.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.label} className="rs-feature-item">
                  <span className="library-folder" aria-hidden="true"><Icon size={20} strokeWidth={1.75}/></span>
                  <span>{item.label}</span>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="rs-landing-auth-wrap" aria-labelledby="rs-auth-heading">
          <div className="rs-auth-card">{authButtonsBlock}</div>
        </section>
      </main>

      <footer className="rs-landing-footer">
        <span className="rs-footer-sentiment">Made for students, by students.</span>
        <div className="rs-footer-meta">
          <span>
            &copy; {currentYear} Resence Study &middot; <a className="resence-sign" href="https://www.resence.in" target="_blank" rel="noopener noreferrer">by <img src="/resence.png" width="92" height="33" alt="Resence"/></a>
          </span>
          {onOpenPrivacy && (
            <button type="button" className="rs-footer-link" onClick={onOpenPrivacy}>
              Privacy
            </button>
          )}
        </div>
      </footer>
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
  const [avatarId, setAvatarId] = useState<string>(
    existingProfile?.avatarId || getLocalAvatarId() || ''
  );
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);

  const showBcaSpec = degree === 'bca' && semester >= 3;
  const showBbaSpec = degree === 'bba' && semester >= 5;
  const showHonours = semester >= 7;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nameCheck = validateDisplayName(displayName);
    if (!nameCheck.valid) {
      setNameError(nameCheck.error);
      setError(nameCheck.error);
      return;
    }
    const semCheck = validateSemester(semester);
    if (!semCheck.valid) {
      setError(semCheck.error);
      return;
    }
    setNameError(null);
    setSaving(true);
    setError(null);
    const now = new Date().toISOString();
    const profile: UserProfile = {
      uid: user.uid,
      displayName: displayName.trim().slice(0, 80),
      email: user.email || '',
      photoURL: user.photoURL || '',
      avatarId: avatarId || undefined,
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
      saveLocalAvatarId(avatarId);
      showToast({
        title: 'Study profile saved',
        description: `${profile.degree.toUpperCase()} · Semester ${profile.semester} ready.`,
        tone: 'success',
      });
      onSaved(profile);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="auth-shell">
      <form className="auth-card" style={{ maxWidth: '580px' }} onSubmit={handleSubmit} noValidate>
        <div className="auth-kicker">Student Profile</div>
        <h2 className="auth-title" style={{ fontSize: '1.75rem' }}>
          {existingProfile ? 'Update Your Study Profile' : 'Personalize Your Dashboard'}
        </h2>
        <p className="auth-sub">
          Tell us your degree and semester so your subjects, notes, and syllabus open automatically.
        </p>

        <div className="form-grid">
          <div className="form-field">
            <span>Choose Your Character Avatar</span>
            <AvatarPicker
              value={avatarId}
              displayName={displayName || user.displayName || 'Student'}
              onChange={setAvatarId}
            />
          </div>

          <label className="form-field">
            <span>Your Name</span>
            <input
              type="text"
              value={displayName}
              onChange={(e) => {
                setDisplayName(e.target.value);
                if (nameError) {
                  const nextCheck = validateDisplayName(e.target.value);
                  setNameError(nextCheck.valid ? null : nextCheck.error);
                }
              }}
              onBlur={() => {
                const check = validateDisplayName(displayName);
                setNameError(check.valid ? null : check.error);
              }}
              placeholder="e.g. Piyush Singh"
              maxLength={80}
              aria-invalid={Boolean(nameError)}
              aria-describedby={nameError ? 'profile-name-error' : undefined}
              required
            />
            {nameError && (
              <span id="profile-name-error" className="rs-field-error" role="alert">
                {nameError}
              </span>
            )}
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
