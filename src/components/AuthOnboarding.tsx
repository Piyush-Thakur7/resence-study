import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { ResenceLogo } from './ResenceLogo';
import type { User } from 'firebase/auth';
import {
  isFirebaseConfigured,
  saveUserProfile,
  signInWithGithub,
  signInWithGoogle,
  type DegreeKey,
  type UserProfile,
} from '../lib/firebase';
import { SPECIALIZATION_LABELS, type HonoursTrackKey, type SpecializationKey } from '../data/syllabus';
import { BBA_SPECIALIZATION_LABELS } from '../data/bbaSyllabus';

interface LoginGateProps {
  onGuestContinue: () => void;
}

export function LoginGate({ onGuestContinue }: LoginGateProps) {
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

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-kicker">
          <ResenceLogo size={24} /> CCSU NEP Portal
        </div>
        <h1 className="auth-title">Resence Study</h1>
        <p className="auth-sub">
          Personalized end-semester preparation for <strong>BCA</strong> and{' '}
          <strong>BBA</strong> students — syllabus, notes, model papers, and lectures in one place.
        </p>

        {!isFirebaseConfigured ? (
          <div className="auth-notice">
            Firebase authentication is being connected. You can preview the full portal as a guest right now.
          </div>
        ) : (
          <div className="auth-actions">
            <button
              type="button"
              className="auth-btn primary"
              disabled={busy !== null}
              onClick={() => handleLogin('google')}
            >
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
          </div>
        )}

        {error && <p className="auth-error">{error}</p>}

        <div className="auth-footer">
          <button type="button" className="text-link-btn" onClick={onGuestContinue}>
            Continue as Guest
          </button>
          <span className="auth-sec-tag">
            <ShieldCheck size={13} /> Secured by Firebase Auth
          </span>
        </div>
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
                { label: '2026–29 (2026–27 Session)', sem: 1 },
                { label: '2025–28 (2025–26 NEP)', sem: 3 },
                { label: '2024–27 (5th Sem)', sem: 5 },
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

        <div style={{ display: 'flex', gap: '10px', marginTop: '18px', justifyContent: 'flex-end' }}>
          {onCancel && (
            <button type="button" className="pill-btn" onClick={onCancel}>
              Cancel
            </button>
          )}
          <button type="submit" className="download-syllabus-btn" disabled={saving}>
            {saving ? 'Saving…' : 'Save & Open Dashboard'}
          </button>
        </div>
      </form>
    </div>
  );
}
