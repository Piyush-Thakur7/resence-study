import { useCallback, useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ArrowRight,
  BookOpen,
  Brain,
  Download,
  FileText,
  LogOut,
  PlayCircle,
  Search,
  User as UserIcon,
  X,
} from 'lucide-react';
import {
  HONOURS_TRACK_LABELS,
  SEMESTERS as BCA_SEMESTERS,
  SPECIALIZATION_LABELS as BCA_SPEC_LABELS,
  SUBJECTS as BCA_SUBJECTS,
  type HonoursTrackKey,
  type SpecializationKey,
  type SubjectItem,
} from './data/syllabus';
import {
  BBA_SEMESTERS,
  BBA_SPECIALIZATION_LABELS,
  BBA_SUBJECTS,
} from './data/bbaSyllabus';
import { SubjectWorkspace, type TabKey } from './components/SubjectWorkspace';
import { AptitudeHub } from './components/AptitudeHub';
import { LoginGate, ProfileSetup } from './components/AuthOnboarding';
import { ResenceLogo } from './components/ResenceLogo';
import {
  getUserProfile,
  isFirebaseConfigured,
  signOutUser,
  subscribeToAuth,
  type DegreeKey,
  type UserProfile,
} from './lib/firebase';

interface RouteState {
  degree: DegreeKey;
  sem: number;
  subjectId: string | null;
  tab: TabKey;
  spec: SpecializationKey;
  track: HonoursTrackKey;
  aptitude: boolean;
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const VALID_TABS: TabKey[] = ['videos', 'notes', 'papers', 'guide', 'flashcards', 'mock', 'mcq'];
const VALID_SPECS: SpecializationKey[] = ['group-a', 'group-b', 'group-c'];
const VALID_TRACKS: HonoursTrackKey[] = ['honours', 'honours-research'];

function getTimeGreeting(): string {
  const hr = new Date().getHours();
  if (hr < 12) return 'Good Morning';
  if (hr < 17) return 'Good Afternoon';
  return 'Good Evening';
}

function parseRouteFromLocation(): RouteState {
  const path = window.location.pathname.replace(/\/+$/, '');
  const params = new URLSearchParams(window.location.search);

  let degree: DegreeKey = 'bca';
  let sem = 3;
  let subjectId: string | null = null;

  const parts = path.split('/').filter(Boolean);
  if ((parts[0] === 'bca' || parts[0] === 'bba') && parts[1] === 'sem' && parts[2]) {
    degree = parts[0];
    const parsedSem = Number(parts[2]);
    if (parsedSem >= 1 && parsedSem <= 8) sem = parsedSem;
    if (parts[3]) subjectId = parts[3];
  } else if (parts[0] === 'sem' && parts[1]) {
    const parsedSem = Number(parts[1]);
    if (parsedSem >= 1 && parsedSem <= 8) sem = parsedSem;
    if (parts[2]) subjectId = parts[2];
  }

  const rawTab = params.get('tab') as TabKey | null;
  const tab: TabKey = rawTab && VALID_TABS.includes(rawTab) ? rawTab : 'videos';

  const rawSpec = params.get('spec') as SpecializationKey | null;
  const spec: SpecializationKey =
    rawSpec && VALID_SPECS.includes(rawSpec) ? rawSpec : 'group-a';

  const rawTrack = params.get('track') as HonoursTrackKey | null;
  const track: HonoursTrackKey =
    rawTrack && VALID_TRACKS.includes(rawTrack) ? rawTrack : 'honours';

  const aptitude = params.get('view') === 'aptitude';

  return { degree, sem, subjectId, tab, spec, track, aptitude };
}

function buildUrl(next: RouteState): string {
  const params = new URLSearchParams();
  if (next.spec !== 'group-a') params.set('spec', next.spec);
  if (next.track !== 'honours') params.set('track', next.track);
  if (next.aptitude) params.set('view', 'aptitude');
  if (next.subjectId && next.tab !== 'videos') params.set('tab', next.tab);

  const base = next.subjectId
    ? `/${next.degree}/sem/${next.sem}/${next.subjectId}`
    : `/${next.degree}/sem/${next.sem}`;
  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}

export function App() {
  const [authReady, setAuthReady] = useState(!isFirebaseConfigured);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [guestMode, setGuestMode] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);

  const initial = useMemo(() => parseRouteFromLocation(), []);
  const [degree, setDegree] = useState<DegreeKey>(initial.degree);
  const [selectedSem, setSelectedSem] = useState<number>(initial.sem);
  const [selectedSpec, setSelectedSpec] = useState<SpecializationKey>(initial.spec);
  const [honoursTrack, setHonoursTrack] = useState<HonoursTrackKey>(initial.track);
  const [showAptitude, setShowAptitude] = useState<boolean>(initial.aptitude);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(initial.subjectId);
  const [activeTab, setActiveTab] = useState<TabKey>(initial.tab);
  const [query, setQuery] = useState('');

  // Capture PWA Install Prompt
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // Firebase Auth listener
  useEffect(() => {
    if (!isFirebaseConfigured) return;
    const unsub = subscribeToAuth(async (u) => {
      setUser(u);
      setAuthReady(true);
      if (u) {
        setGuestMode(false);
        setProfileLoading(true);
        try {
          const p = await getUserProfile(u.uid);
          setProfile(p);
          if (p) {
            const pSpec =
              p.degree === 'bca' && VALID_SPECS.includes(p.specialization as SpecializationKey)
                ? (p.specialization as SpecializationKey)
                : 'group-a';
            const pTrack = VALID_TRACKS.includes(p.honoursTrack as HonoursTrackKey)
              ? (p.honoursTrack as HonoursTrackKey)
              : 'honours';
            setDegree(p.degree);
            setSelectedSem(p.semester);
            setSelectedSpec(pSpec);
            setHonoursTrack(pTrack);
            if (!parseRouteFromLocation().subjectId) {
              const targetUrl = buildUrl({
                degree: p.degree,
                sem: p.semester,
                subjectId: null,
                tab: 'videos',
                spec: pSpec,
                track: pTrack,
                aptitude: parseRouteFromLocation().aptitude,
              });
              window.history.replaceState(null, '', targetUrl);
            }
          }
        } finally {
          setProfileLoading(false);
        }
      } else {
        setProfile(null);
      }
    });
    return unsub;
  }, []);

  // Keep URL synced for browser Back/Forward
  useEffect(() => {
    const onPopState = () => {
      const r = parseRouteFromLocation();
      setDegree(r.degree);
      setSelectedSem(r.sem);
      setSelectedSubjectId(r.subjectId);
      setActiveTab(r.tab);
      setSelectedSpec(r.spec);
      setHonoursTrack(r.track);
      setShowAptitude(r.aptitude);
      setQuery('');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback(
    (patch: Partial<RouteState>, replace = false) => {
      const next: RouteState = {
        degree: patch.degree ?? degree,
        sem: patch.sem ?? selectedSem,
        subjectId: patch.subjectId !== undefined ? patch.subjectId : selectedSubjectId,
        tab: patch.tab ?? activeTab,
        spec: patch.spec ?? selectedSpec,
        track: patch.track ?? honoursTrack,
        aptitude: patch.aptitude !== undefined ? patch.aptitude : showAptitude,
      };
      setDegree(next.degree);
      setSelectedSem(next.sem);
      setSelectedSubjectId(next.subjectId);
      setActiveTab(next.tab);
      setSelectedSpec(next.spec);
      setHonoursTrack(next.track);
      setShowAptitude(next.aptitude);

      const url = buildUrl(next);
      if (url !== `${window.location.pathname}${window.location.search}`) {
        if (replace) window.history.replaceState(null, '', url);
        else window.history.pushState(null, '', url);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [degree, selectedSem, selectedSubjectId, activeTab, selectedSpec, honoursTrack, showAptitude]
  );

  const activeSemesters = degree === 'bba' ? BBA_SEMESTERS : BCA_SEMESTERS;
  const activeSubjectsList = degree === 'bba' ? BBA_SUBJECTS : BCA_SUBJECTS;

  const selectedSubject = useMemo(
    () =>
      activeSubjectsList.find((s) => s.id === selectedSubjectId) ??
      BCA_SUBJECTS.find((s) => s.id === selectedSubjectId) ??
      BBA_SUBJECTS.find((s) => s.id === selectedSubjectId) ??
      null,
    [activeSubjectsList, selectedSubjectId]
  );

  const semMeta = useMemo(
    () => activeSemesters.find((s) => s.sem === selectedSem) ?? activeSemesters[0],
    [activeSemesters, selectedSem]
  );

  const effectiveSpec: SpecializationKey = useMemo(() => {
    if (!semMeta.hasSpecializations || !semMeta.availableSpecs) return selectedSpec;
    return semMeta.availableSpecs.includes(selectedSpec)
      ? selectedSpec
      : semMeta.availableSpecs[0];
  }, [semMeta, selectedSpec]);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return activeSubjectsList.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        s.courseType.toLowerCase().includes(q)
    );
  }, [query, activeSubjectsList]);

  const semesterSubjects = useMemo(() => {
    return activeSubjectsList.filter((s) => {
      if (s.semester !== selectedSem) return false;
      if (semMeta.hasHonoursTrack && s.honoursTrack && s.honoursTrack !== 'both') {
        if (s.honoursTrack !== honoursTrack) return false;
      }
      if (degree === 'bca' && s.category === 'specialization' && s.specialization !== effectiveSpec) {
        return false;
      }
      return true;
    });
  }, [activeSubjectsList, selectedSem, semMeta, honoursTrack, degree, effectiveSpec]);

  const mainSubjects = semesterSubjects.filter((s) => s.category !== 'elective-or');
  const orSubjects = semesterSubjects.filter((s) => s.category === 'elective-or');

  if (!authReady || profileLoading) {
    return (
      <div className="auth-shell">
        <div className="auth-card" style={{ textAlign: 'center' }}>
          <p style={{ margin: 0, color: 'var(--ink-muted)' }}>Loading Resence Study…</p>
        </div>
      </div>
    );
  }

  if (!user && !guestMode) {
    return <LoginGate onGuestContinue={() => setGuestMode(true)} />;
  }

  if (user && (!profile || editingProfile)) {
    return (
      <ProfileSetup
        user={user}
        existingProfile={profile}
        onSaved={(saved) => {
          setProfile(saved);
          setEditingProfile(false);
          navigate({
            degree: saved.degree,
            sem: saved.semester,
            subjectId: null,
            spec:
              saved.degree === 'bca' && VALID_SPECS.includes(saved.specialization as SpecializationKey)
                ? (saved.specialization as SpecializationKey)
                : 'group-a',
            track: VALID_TRACKS.includes(saved.honoursTrack as HonoursTrackKey)
              ? (saved.honoursTrack as HonoursTrackKey)
              : 'honours',
          });
        }}
        onCancel={profile ? () => setEditingProfile(false) : undefined}
      />
    );
  }

  const firstName = (profile?.displayName || user?.displayName || 'Student').split(' ')[0];
  const greeting = getTimeGreeting();

  return (
    <div>
      <header className="site-header">
        <div className="container">
          <div className="pwa-header-row">
            <div
              className="brand-lockup"
              onClick={() => {
                setQuery('');
                setSearchOpen(false);
                navigate({ subjectId: null, aptitude: false });
              }}
            >
              <ResenceLogo size={30} />
              <div>
                <h1 className="brand-title-compact">Resence Study</h1>
                <p className="brand-sub desktop-only-sub">
                  CCSU NEP · {degree.toUpperCase()} · {selectedSem <= 2 ? '2026–27 Session' : '2025–26 Batch'}
                </p>
              </div>
            </div>

            <div className="header-actions">
              {!profile && (
                <div className="degree-switch" role="group" aria-label="Select Degree">
                  <button
                    type="button"
                    className={`degree-tab ${degree === 'bca' ? 'active' : ''}`}
                    onClick={() => {
                      setQuery('');
                      navigate({ degree: 'bca', subjectId: null, aptitude: false });
                    }}
                  >
                    BCA
                  </button>
                  <button
                    type="button"
                    className={`degree-tab ${degree === 'bba' ? 'active' : ''}`}
                    onClick={() => {
                      setQuery('');
                      navigate({ degree: 'bba', subjectId: null, aptitude: false });
                    }}
                  >
                    BBA
                  </button>
                </div>
              )}

              <button
                type="button"
                className={`pill-btn ${showAptitude ? 'active' : ''}`}
                onClick={() => {
                  setQuery('');
                  setSearchOpen(false);
                  navigate({ aptitude: !showAptitude, subjectId: null });
                }}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                title="Aptitude & Logical Reasoning"
              >
                <Brain size={14} /> Aptitude
              </button>

              <button
                type="button"
                className="icon-btn"
                onClick={() => setSearchOpen((o) => !o)}
                aria-label="Search subjects"
                title="Search subjects"
              >
                {searchOpen ? <X size={15} /> : <Search size={15} />}
              </button>

              {installEvent && (
                <button
                  type="button"
                  className="icon-btn"
                  onClick={async () => {
                    await installEvent.prompt();
                    setInstallEvent(null);
                  }}
                  title="Install Resence Study App"
                >
                  <Download size={15} />
                </button>
              )}

              {user ? (
                <>
                  <button
                    type="button"
                    className="profile-chip"
                    onClick={() => setEditingProfile(true)}
                  >
                    <UserIcon size={14} /> {firstName}
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => signOutUser()}
                    aria-label="Sign out"
                    title="Sign out"
                  >
                    <LogOut size={14} />
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="profile-chip"
                  onClick={() => setGuestMode(false)}
                >
                  <UserIcon size={14} /> Sign In
                </button>
              )}
            </div>
          </div>

          {searchOpen && (
            <div className="mobile-search-drawer">
              <div className="search-wrap" style={{ width: '100%' }}>
                <Search size={15} className="search-icon" />
                <input
                  type="search"
                  autoFocus
                  className="search-input"
                  placeholder={`Search ${degree.toUpperCase()} subject or code…`}
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    if (selectedSubjectId || showAptitude) {
                      navigate({ subjectId: null, aptitude: false }, true);
                    }
                  }}
                />
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="container">
        {showAptitude ? (
          <AptitudeHub onBack={() => navigate({ aptitude: false })} />
        ) : selectedSubject ? (
          <SubjectWorkspace
            subject={selectedSubject}
            semesterRoman={
              activeSemesters.find((s) => s.sem === selectedSubject.semester)?.roman ??
              String(selectedSubject.semester)
            }
            activeTab={activeTab}
            onTabChange={(tab) => navigate({ tab })}
            onBack={() => navigate({ sem: selectedSubject.semester, subjectId: null })}
          />
        ) : query.trim() ? (
          <section className="sem-section app-fade">
            <div className="subjects-header">
              <h2 className="subjects-heading">
                {degree.toUpperCase()} Results ({searchResults.length})
              </h2>
              <button
                type="button"
                className="pill-btn"
                onClick={() => {
                  setQuery('');
                  setSearchOpen(false);
                }}
              >
                Clear
              </button>
            </div>
            {searchResults.length === 0 ? (
              <div className="panel-card">
                <p style={{ margin: 0, color: 'var(--ink-muted)' }}>
                  No subjects matched “{query}”.
                </p>
              </div>
            ) : (
              <div className="subjects-grid">
                {searchResults.map((sub) => (
                  <SubjectCard
                    key={sub.id}
                    subject={sub}
                    showSemTag
                    onOpen={() => {
                      setQuery('');
                      setSearchOpen(false);
                      navigate({ degree, sem: sub.semester, subjectId: sub.id, tab: 'videos' });
                    }}
                  />
                ))}
              </div>
            )}
          </section>
        ) : (
          <div className="app-fade">
            {/* Compact Personalized Greeting Banner */}
            <section className="greeting-banner">
              <div>
                <h2 className="greeting-title">
                  {greeting}, {firstName}
                </h2>
                <p className="greeting-sub">
                  {profile
                    ? `${profile.degree.toUpperCase()} NEP · Sem ${profile.semester}${
                        profile.degree === 'bba' && profile.semester >= 5
                          ? ` · ${BBA_SPECIALIZATION_LABELS[profile.specialization] || profile.specialization}`
                          : profile.degree === 'bca' && profile.semester >= 3
                          ? ` · ${BCA_SPEC_LABELS[profile.specialization as SpecializationKey] || profile.specialization}`
                          : ''
                      }`
                    : `${degree.toUpperCase()} NEP · Sem ${semMeta.roman} · Sign in to save your track`}
                </p>
              </div>
            </section>

            {/* Horizontal Semester Rail (Guest / No Saved Profile only) */}
            {!profile && (
              <section className="sem-section">
                <div className="sem-rail" role="tablist" aria-label="Semesters">
                  {activeSemesters.map((s) => (
                    <button
                      key={s.sem}
                      type="button"
                      role="tab"
                      aria-selected={selectedSem === s.sem}
                      className={`sem-rail-pill ${selectedSem === s.sem ? 'active' : ''}`}
                      onClick={() => {
                        setQuery('');
                        navigate({ sem: s.sem, subjectId: null });
                      }}
                    >
                      <span className="sem-rail-title">Sem {s.roman}</span>
                      <span className="sem-rail-meta">
                        {s.totalCredits} Credits
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Specialization & Honours Track Controls (Guest / No Saved Profile only) */}
            {!profile && (semMeta.hasSpecializations || semMeta.hasHonoursTrack) && (
              <section className="controls-panel">
                {semMeta.hasHonoursTrack && (
                  <div className="control-row">
                    <span className="control-title">4th Year Track</span>
                    <div className="pill-group">
                      {(['honours', 'honours-research'] as HonoursTrackKey[]).map((track) => (
                        <button
                          key={track}
                          type="button"
                          className={`pill-btn ${honoursTrack === track ? 'active' : ''}`}
                          onClick={() => navigate({ track })}
                        >
                          {HONOURS_TRACK_LABELS[track]}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {degree === 'bca' && semMeta.hasSpecializations && semMeta.availableSpecs && (
                  <div className="control-row">
                    <span className="control-title">Specialization</span>
                    <div className="pill-group">
                      {semMeta.availableSpecs.map((spec) => (
                        <button
                          key={spec}
                          type="button"
                          className={`pill-btn ${effectiveSpec === spec ? 'active' : ''}`}
                          onClick={() => navigate({ spec })}
                        >
                          {BCA_SPEC_LABELS[spec]}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {degree === 'bba' && semMeta.hasSpecializations && (
                  <div className="control-row">
                    <span className="control-title">BBA Streams (Sem V–VIII)</span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                      Finance · Marketing · HR · Analytics · IB · SCM
                    </span>
                  </div>
                )}
              </section>
            )}

            {/* Main Subjects */}
            <section style={{ marginTop: '6px' }}>
              <div className="subjects-header">
                <h2 className="subjects-heading">
                  {degree.toUpperCase()} Sem {semMeta.roman} Subjects
                </h2>
                <span className="subjects-note">{semMeta.exitMilestone}</span>
              </div>

              <div className="subjects-grid">
                {mainSubjects.map((sub) => (
                  <SubjectCard
                    key={sub.id}
                    subject={sub}
                    onOpen={() => {
                      setQuery('');
                      navigate({ degree, sem: sub.semester, subjectId: sub.id, tab: 'videos' });
                    }}
                  />
                ))}
              </div>

              {/* OR / Elective Choices */}
              {orSubjects.length > 0 && (
                <div className="or-block">
                  <div className="or-header">
                    <div>
                      <span className="or-tag">OR / Elective</span>
                      <span style={{ marginLeft: '10px', fontSize: '0.86rem', fontWeight: 600 }}>
                        {orSubjects[0].orGroupLabel}
                      </span>
                    </div>
                  </div>
                  <div className="subjects-grid" style={{ marginBottom: 0 }}>
                    {orSubjects.map((sub) => (
                      <SubjectCard
                        key={sub.id}
                        subject={sub}
                        onOpen={() => {
                          setQuery('');
                          navigate({ degree, sem: sub.semester, subjectId: sub.id, tab: 'videos' });
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      <footer className="container site-footer">
        <span>Resence Study — Notes, Model Papers &amp; Exam Guide</span>
        <span>© 2026 Resence</span>
      </footer>
    </div>
  );
}

function SubjectCard({
  subject,
  showSemTag = false,
  onOpen,
}: {
  subject: SubjectItem;
  showSemTag?: boolean;
  onOpen: () => void;
}) {
  const hasNotesPdf = (subject.noteDocs?.length ?? 0) > 0;
  const hasModelPapers = (subject.modelPaperDocs?.length ?? 0) > 0;
  const hasVideo = subject.videos.length > 0;

  return (
    <button type="button" className="subject-card" onClick={onOpen}>
      <div>
        <div className="subject-top">
          <span className="code-badge">{subject.code}</span>
          <span className="type-badge">
            {showSemTag ? `Sem ${subject.semester} · ` : ''}
            {subject.courseType} · {subject.credits} Cr
          </span>
        </div>

        <h3 className="subject-title">{subject.title}</h3>
        <div className="subject-meta">
          {subject.practicalCode ? `Practical: ${subject.practicalCode}` : 'Theory / Workshop'}
        </div>
      </div>

      <div className="subject-foot">
        <span style={{ display: 'inline-flex', gap: '10px', alignItems: 'center' }}>
          <span style={{ display: 'inline-flex', gap: '4px', alignItems: 'center' }}>
            <PlayCircle size={13} /> {hasVideo ? 'Video' : 'Lectures'}
          </span>
          <span style={{ display: 'inline-flex', gap: '4px', alignItems: 'center' }}>
            <BookOpen size={13} /> {hasNotesPdf ? 'Notes PDF' : 'Summary'}
          </span>
          {hasModelPapers && (
            <span style={{ display: 'inline-flex', gap: '4px', alignItems: 'center' }}>
              <FileText size={13} /> {subject.modelPaperDocs!.length}{' '}
              {subject.modelPaperDocs!.length === 1 ? 'Paper' : 'Papers'}
            </span>
          )}
        </span>
        <ArrowRight size={14} />
      </div>
    </button>
  );
}

export default App;
