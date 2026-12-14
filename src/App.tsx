import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight, BookOpen, FileText, PlayCircle, Search } from 'lucide-react';
import {
  HONOURS_TRACK_LABELS,
  SEMESTERS,
  SPECIALIZATION_LABELS,
  SUBJECTS,
  type HonoursTrackKey,
  type SpecializationKey,
  type SubjectItem,
} from './data/syllabus';
import { SubjectWorkspace, type TabKey } from './components/SubjectWorkspace';

interface RouteState {
  sem: number;
  subjectId: string | null;
  tab: TabKey;
  spec: SpecializationKey;
  track: HonoursTrackKey;
}

const VALID_TABS: TabKey[] = ['videos', 'notes', 'papers', 'guide'];
const VALID_SPECS: SpecializationKey[] = ['group-a', 'group-b', 'group-c'];
const VALID_TRACKS: HonoursTrackKey[] = ['honours', 'honours-research'];

function parseRouteFromLocation(): RouteState {
  const path = window.location.pathname.replace(/\/+$/, '');
  const params = new URLSearchParams(window.location.search);

  let sem = 3;
  let subjectId: string | null = null;

  const parts = path.split('/').filter(Boolean);
  if (parts[0] === 'sem' && parts[1]) {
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

  return { sem, subjectId, tab, spec, track };
}

function buildUrl(next: RouteState): string {
  const params = new URLSearchParams();
  if (next.spec !== 'group-a') params.set('spec', next.spec);
  if (next.track !== 'honours') params.set('track', next.track);
  if (next.subjectId && next.tab !== 'videos') params.set('tab', next.tab);

  const base = next.subjectId
    ? `/sem/${next.sem}/${next.subjectId}`
    : `/sem/${next.sem}`;
  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}

export function App() {
  const initial = useMemo(() => parseRouteFromLocation(), []);
  const [selectedSem, setSelectedSem] = useState<number>(initial.sem);
  const [selectedSpec, setSelectedSpec] = useState<SpecializationKey>(initial.spec);
  const [honoursTrack, setHonoursTrack] = useState<HonoursTrackKey>(initial.track);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(initial.subjectId);
  const [activeTab, setActiveTab] = useState<TabKey>(initial.tab);
  const [query, setQuery] = useState('');

  // Sync URL on initial load if at root "/" so Back button always has an anchor
  useEffect(() => {
    if (window.location.pathname === '/' || window.location.pathname === '') {
      const url = buildUrl({
        sem: selectedSem,
        subjectId: selectedSubjectId,
        tab: activeTab,
        spec: selectedSpec,
        track: honoursTrack,
      });
      window.history.replaceState(null, '', url);
    }
  }, []);

  // Listen to Browser Back / Forward buttons
  useEffect(() => {
    const onPopState = () => {
      const r = parseRouteFromLocation();
      setSelectedSem(r.sem);
      setSelectedSubjectId(r.subjectId);
      setActiveTab(r.tab);
      setSelectedSpec(r.spec);
      setHonoursTrack(r.track);
      setQuery('');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback(
    (patch: Partial<RouteState>, replace = false) => {
      const next: RouteState = {
        sem: patch.sem ?? selectedSem,
        subjectId: patch.subjectId !== undefined ? patch.subjectId : selectedSubjectId,
        tab: patch.tab ?? activeTab,
        spec: patch.spec ?? selectedSpec,
        track: patch.track ?? honoursTrack,
      };
      setSelectedSem(next.sem);
      setSelectedSubjectId(next.subjectId);
      setActiveTab(next.tab);
      setSelectedSpec(next.spec);
      setHonoursTrack(next.track);

      const url = buildUrl(next);
      if (url !== `${window.location.pathname}${window.location.search}`) {
        if (replace) window.history.replaceState(null, '', url);
        else window.history.pushState(null, '', url);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [selectedSem, selectedSubjectId, activeTab, selectedSpec, honoursTrack]
  );

  const selectedSubject = useMemo(
    () => SUBJECTS.find((s) => s.id === selectedSubjectId) ?? null,
    [selectedSubjectId]
  );

  const semMeta = useMemo(
    () => SEMESTERS.find((s) => s.sem === selectedSem) ?? SEMESTERS[0],
    [selectedSem]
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
    return SUBJECTS.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        s.courseType.toLowerCase().includes(q)
    );
  }, [query]);

  const semesterSubjects = useMemo(() => {
    return SUBJECTS.filter((s) => {
      if (s.semester !== selectedSem) return false;
      if (semMeta.hasHonoursTrack && s.honoursTrack && s.honoursTrack !== 'both') {
        if (s.honoursTrack !== honoursTrack) return false;
      }
      if (s.category === 'specialization' && s.specialization !== effectiveSpec) {
        return false;
      }
      return true;
    });
  }, [selectedSem, semMeta, honoursTrack, effectiveSpec]);

  const mainSubjects = semesterSubjects.filter((s) => s.category !== 'elective-or');
  const orSubjects = semesterSubjects.filter((s) => s.category === 'elective-or');

  const years = [1, 2, 3, 4].map((yr) => {
    const pair = SEMESTERS.filter((s) => s.year === yr);
    return {
      year: yr,
      label: pair[0].yearLabel,
      exit: pair[0].exitMilestone,
      sems: pair,
    };
  });

  const handleOpenSubject = (sub: SubjectItem) => {
    setQuery('');
    navigate({ sem: sub.semester, subjectId: sub.id, tab: 'videos' });
  };

  return (
    <div>
      <header className="site-header">
        <div className="container header-inner">
          <div
            style={{ cursor: 'pointer' }}
            onClick={() => {
              setQuery('');
              navigate({ subjectId: null });
            }}
          >
            <h1 className="brand-title">BCA End Semester Preparation</h1>
            <p className="brand-sub">
              CCSU NEP 2025–26 · 4-Year Curriculum (Semesters I – VIII)
            </p>
          </div>

          <div className="search-wrap">
            <Search size={15} className="search-icon" />
            <input
              type="search"
              className="search-input"
              placeholder="Search subject or code (e.g. DBMS, 3001T)…"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (selectedSubjectId) navigate({ subjectId: null }, true);
              }}
            />
          </div>
        </div>
      </header>

      <main className="container">
        {selectedSubject ? (
          <SubjectWorkspace
            subject={selectedSubject}
            semesterRoman={
              SEMESTERS.find((s) => s.sem === selectedSubject.semester)?.roman ??
              String(selectedSubject.semester)
            }
            activeTab={activeTab}
            onTabChange={(tab) => navigate({ tab })}
            onBack={() => navigate({ sem: selectedSubject.semester, subjectId: null })}
          />
        ) : query.trim() ? (
          <section className="sem-section">
            <div className="subjects-header">
              <h2 className="subjects-heading">
                Search Results ({searchResults.length})
              </h2>
              <button
                type="button"
                className="pill-btn"
                onClick={() => setQuery('')}
              >
                Clear search
              </button>
            </div>
            {searchResults.length === 0 ? (
              <div className="panel-card">
                <p style={{ margin: 0, color: 'var(--ink-muted)' }}>
                  No subjects matched “{query}”. Try a course code like <code>BCA 3002T</code> or name like <code>Operating Systems</code>.
                </p>
              </div>
            ) : (
              <div className="subjects-grid">
                {searchResults.map((sub) => (
                  <SubjectCard
                    key={sub.id}
                    subject={sub}
                    showSemTag
                    onOpen={() => handleOpenSubject(sub)}
                  />
                ))}
              </div>
            )}
          </section>
        ) : (
          <>
            {/* 4-Year / 8-Semester Selector */}
            <section className="sem-section">
              <p className="section-label">Select Year & Semester</p>
              <div className="years-grid">
                {years.map((y) => (
                  <div key={y.year} className="year-group">
                    <div className="year-meta">
                      <span className="year-title">{y.label}</span>
                      <span className="year-exit">{y.exit}</span>
                    </div>
                    <div className="sem-pair">
                      {y.sems.map((s) => (
                        <button
                          key={s.sem}
                          type="button"
                          className={`sem-btn ${selectedSem === s.sem ? 'active' : ''}`}
                          onClick={() => {
                            setQuery('');
                            navigate({ sem: s.sem, subjectId: null });
                          }}
                        >
                          <span className="sem-btn-num">Sem {s.roman}</span>
                          <span className="sem-btn-sub">{s.totalCredits} Credits</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Specialization & Honours Track Controls */}
            {(semMeta.hasSpecializations || semMeta.hasHonoursTrack) && (
              <section className="controls-panel">
                {semMeta.hasHonoursTrack && (
                  <div className="control-row">
                    <span className="control-title">4th Year Degree Track</span>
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

                {semMeta.hasSpecializations && semMeta.availableSpecs && (
                  <div className="control-row">
                    <span className="control-title">Specialization Group</span>
                    <div className="pill-group">
                      {semMeta.availableSpecs.map((spec) => (
                        <button
                          key={spec}
                          type="button"
                          className={`pill-btn ${effectiveSpec === spec ? 'active' : ''}`}
                          onClick={() => navigate({ spec })}
                        >
                          {SPECIALIZATION_LABELS[spec]}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* Main Subjects */}
            <section style={{ marginTop: '10px' }}>
              <div className="subjects-header">
                <h2 className="subjects-heading">
                  Semester {semMeta.roman} Subjects
                </h2>
                <span className="subjects-note">
                  Click any subject for Videos, In-Site Notes, Model Papers & Syllabus
                </span>
              </div>

              <div className="subjects-grid">
                {mainSubjects.map((sub) => (
                  <SubjectCard
                    key={sub.id}
                    subject={sub}
                    onOpen={() => handleOpenSubject(sub)}
                  />
                ))}
              </div>

              {/* OR / Elective Choices */}
              {orSubjects.length > 0 && (
                <div className="or-block">
                  <div className="or-header">
                    <div>
                      <span className="or-tag">OR / Elective Options</span>
                      <span style={{ marginLeft: '10px', fontSize: '0.88rem', fontWeight: 600 }}>
                        {orSubjects[0].orGroupLabel}
                      </span>
                    </div>
                    <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                      Select the subject you opted for
                    </span>
                  </div>
                  <div className="subjects-grid" style={{ marginBottom: 0 }}>
                    {orSubjects.map((sub) => (
                      <SubjectCard
                        key={sub.id}
                        subject={sub}
                        onOpen={() => handleOpenSubject(sub)}
                      />
                    ))}
                  </div>
                </div>
              )}
            </section>
          </>
        )}
      </main>

      <footer className="container site-footer">
        <span>CCSU NEP 2025–26 · BCA End Semester Preparation</span>
        <span>View syllabus before downloading · Notes & Model Papers read-only in portal</span>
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
              <FileText size={13} /> {subject.modelPaperDocs!.length} Papers
            </span>
          )}
        </span>
        <ArrowRight size={14} />
      </div>
    </button>
  );
}

export default App;
