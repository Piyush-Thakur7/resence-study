import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Layers } from 'lucide-react';
import { SUBJECTS, SEMESTERS, type SubjectItem } from '../data/syllabus';
import { BBA_SUBJECTS, BBA_SEMESTERS } from '../data/bbaSyllabus';
import { getSubjectFlashcards } from '../data/allFlashcards';
import { FlashcardDeck } from './FlashcardDeck';
import type { DegreeKey } from '../lib/firebase';

interface FlashcardsHubProps {
  defaultDegree: DegreeKey;
  defaultSemester: number;
  initialSubjectId?: string | null;
  onBack: () => void;
  onOpenSubject: (subjectId: string) => void;
}

export function FlashcardsHub({
  defaultDegree,
  defaultSemester,
  initialSubjectId,
  onBack,
  onOpenSubject,
}: FlashcardsHubProps) {
  const [deg, setDeg] = useState<DegreeKey>(defaultDegree);
  const [sem, setSem] = useState<number>(defaultSemester);

  const semList = deg === 'bca' ? SEMESTERS : BBA_SEMESTERS;
  const pool = useMemo(() => (deg === 'bca' ? SUBJECTS : BBA_SUBJECTS), [deg]);

  const semSubjects = useMemo(() => {
    return pool.filter((s) => s.semester === sem && getSubjectFlashcards(s).length > 0);
  }, [pool, sem]);

  const [selectedId, setSelectedId] = useState<string>(() => {
    if (initialSubjectId) {
      const hit = [...SUBJECTS, ...BBA_SUBJECTS].find((s) => s.id === initialSubjectId);
      if (hit && getSubjectFlashcards(hit).length > 0) return hit.id;
    }
    return semSubjects[0]?.id ?? '';
  });

  useEffect(() => {
    if (!semSubjects.some((s) => s.id === selectedId)) {
      setSelectedId(semSubjects[0]?.id ?? '');
    }
  }, [semSubjects, selectedId]);

  const activeSubject: SubjectItem | undefined = useMemo(
    () => semSubjects.find((s) => s.id === selectedId) ?? semSubjects[0],
    [semSubjects, selectedId]
  );

  const activeCards = useMemo(
    () => (activeSubject ? getSubjectFlashcards(activeSubject) : []),
    [activeSubject]
  );

  const totalForDeg = useMemo(
    () => pool.reduce((acc, s) => acc + getSubjectFlashcards(s).length, 0),
    [pool]
  );

  return (
    <section className="workspace-view fade-in">
      <div className="workspace-topbar">
        <button type="button" className="back-btn" onClick={onBack}>
          <ArrowLeft size={16} /> Back to Dashboard
        </button>
        <div className="workspace-breadcrumbs">
          <span>RESENCE</span>
          <span>/</span>
          <span className="crumb-active">3D Flashcards</span>
        </div>
      </div>

      <div className="panel-card fc-selector-card">
        <div className="fc-selector-head">
          <div>
            <h2 className="fc-hub-title">
              <Layers size={18} /> 3D Active Recall Flashcards
            </h2>
            <p className="fc-sub">
              {deg.toUpperCase()} library · {totalForDeg} cards across {semList.length} semesters · Select a semester &amp; subject
            </p>
          </div>

          <div className="fc-deg-switch" role="group" aria-label="Degree filter">
            <button
              type="button"
              className={`pill-btn ${deg === 'bca' ? 'active' : ''}`}
              onClick={() => setDeg('bca')}
            >
              BCA
            </button>
            <button
              type="button"
              className={`pill-btn ${deg === 'bba' ? 'active' : ''}`}
              onClick={() => setDeg('bba')}
            >
              BBA
            </button>
          </div>
        </div>

        <div className="fc-sem-row" role="tablist" aria-label="Semester selector">
          {semList.map((s) => (
            <button
              key={s.sem}
              type="button"
              role="tab"
              aria-selected={sem === s.sem}
              className={`pill-btn ${sem === s.sem ? 'active' : ''}`}
              onClick={() => setSem(s.sem)}
            >
              Sem {s.roman}
            </button>
          ))}
        </div>

        <div className="fc-subject-chips" role="tablist" aria-label="Subject selector">
          {semSubjects.map((sub) => {
            const count = getSubjectFlashcards(sub).length;
            return (
              <button
                key={sub.id}
                type="button"
                role="tab"
                aria-selected={activeSubject?.id === sub.id}
                className={`pill-btn ${activeSubject?.id === sub.id ? 'active' : ''}`}
                onClick={() => setSelectedId(sub.id)}
              >
                <span>{sub.code}</span>
                <span className="fc-chip-name">{sub.title}</span>
                <span className="fc-chip-count">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {activeSubject && activeCards.length > 0 ? (
        <>
          <FlashcardDeck
            subjectId={activeSubject.id}
            subjectTitle={`${activeSubject.code} · ${activeSubject.title}`}
            cards={activeCards}
          />
          <div className="fc-open-subject-row">
            <button
              type="button"
              className="pill-btn"
              onClick={() => onOpenSubject(activeSubject.id)}
            >
              Open Full {activeSubject.code} Workspace →
            </button>
          </div>
        </>
      ) : (
        <div className="panel-card">
          <p className="fc-sub">No flashcards available for this filter.</p>
        </div>
      )}
    </section>
  );
}
