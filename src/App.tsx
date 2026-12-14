import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, PlayCircle, Search, FileText } from 'lucide-react';
import {
  HONOURS_TRACK_LABELS,
  SEMESTERS,
  SPECIALIZATION_LABELS,
  SUBJECTS,
  type HonoursTrackKey,
  type SpecializationKey,
  type SubjectItem,
} from './data/syllabus';
import { SubjectWorkspace } from './components/SubjectWorkspace';

export function App() {
  const [selectedSem, setSelectedSem] = useState<number>(3);
  const [selectedSpec, setSelectedSpec] = useState<SpecializationKey>('group-a');
  const [honoursTrack, setHonoursTrack] = useState<HonoursTrackKey>('honours');
  const [selectedSubject, setSelectedSubject] = useState<SubjectItem | null>(null);
  const [query, setQuery] = useState('');

  const semMeta = useMemo(
    () => SEMESTERS.find((s) => s.sem === selectedSem) ?? SEMESTERS[0],
    [selectedSem]
  );

  // Ensure selectedSpec is valid for the active semester (Sem 5-8 only list Group A & Group B)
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

  const handleSelectSemester = (sem: number) => {
    setSelectedSem(sem);
    setSelectedSubject(null);
    setQuery('');
  };

  return (
    <div>
      <header className="site-header">
        <div className="container header-inner">
          <div>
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
                if (selectedSubject) setSelectedSubject(null);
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
            onBack={() => setSelectedSubject(null)}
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
                    onOpen={() => setSelectedSubject(sub)}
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
                          onClick={() => handleSelectSemester(s.sem)}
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
                          onClick={() => setHonoursTrack(track)}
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
                          onClick={() => setSelectedSpec(spec)}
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
                  Click any subject for Videos, In-Site Notes, Model Papers & Syllabus Download
                </span>
              </div>

              <div className="subjects-grid">
                {mainSubjects.map((sub) => (
                  <SubjectCard
                    key={sub.id}
                    subject={sub}
                    onOpen={() => setSelectedSubject(sub)}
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
                        onOpen={() => setSelectedSubject(sub)}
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
        <span>Syllabus PDFs downloadable per subject · Notes & Model Papers read-only in portal</span>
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
