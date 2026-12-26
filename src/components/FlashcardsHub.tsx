import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Layers, SlidersHorizontal } from 'lucide-react';
import {
  SUBJECTS,
  SEMESTERS,
  type HonoursTrackKey,
  type SpecializationKey,
  type SubjectItem,
} from '../data/syllabus';
import { BBA_SUBJECTS, BBA_SEMESTERS } from '../data/bbaSyllabus';
import { getSubjectFlashcards } from '../data/allFlashcards';
import { FlashcardDeck } from './FlashcardDeck';
import type { DegreeKey } from '../lib/firebase';

interface FlashcardsHubProps {
  defaultDegree: DegreeKey;
  defaultSemester: number;
  initialSubjectId?: string | null;
  lockedProfile?: boolean;
  specialization?: SpecializationKey;
  honoursTrack?: HonoursTrackKey;
  onEditProfile?: () => void;
  onBack: () => void;
  onOpenSubject: (subjectId: string) => void;
}

export function FlashcardsHub({
  defaultDegree,
  defaultSemester,
  initialSubjectId,
  lockedProfile = false,
  specialization,
  honoursTrack,
  onEditProfile,
  onBack,
  onOpenSubject,
}: FlashcardsHubProps) {
  const [guestDeg, setGuestDeg] = useState<DegreeKey>(defaultDegree);
  const [guestSem, setGuestSem] = useState<number>(defaultSemester);

  const deg: DegreeKey = lockedProfile ? defaultDegree : guestDeg;
  const sem: number = lockedProfile ? defaultSemester : guestSem;

  const semList = deg === 'bca' ? SEMESTERS : BBA_SEMESTERS;
  const semMeta = useMemo(
    () => semList.find((s) => s.sem === sem) ?? semList[0],
    [semList, sem]
  );
  const pool = useMemo(() => (deg === 'bca' ? SUBJECTS : BBA_SUBJECTS), [deg]);

  const semSubjects = useMemo(() => {
    return pool.filter((s) => {
      if (s.semester !== sem) return false;
      if (getSubjectFlashcards(s).length === 0) return false;
      if (lockedProfile) {
        if (
          semMeta?.hasHonoursTrack &&
          honoursTrack &&
          s.honoursTrack &&
          s.honoursTrack !== 'both' &&
          s.honoursTrack !== honoursTrack
        ) {
          return false;
        }
        if (
          deg === 'bca' &&
          specialization &&
          s.category === 'specialization' &&
          s.specialization !== specialization
        ) {
          return false;
        }
      }
      return true;
    });
  }, [pool, sem, lockedProfile, semMeta, honoursTrack, deg, specialization]);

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

  const totalCardsForScope = useMemo(
    () =>
      (lockedProfile ? semSubjects : pool).reduce(
        (acc, s) => acc + getSubjectFlashcards(s).length,
        0
      ),
    [lockedProfile, semSubjects, pool]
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
              {lockedProfile
                ? `${deg.toUpperCase()} · Semester ${semMeta?.roman ?? sem} · ${totalCardsForScope} cards across ${semSubjects.length} subjects`
                : `${deg.toUpperCase()} library · ${totalCardsForScope} cards across ${semList.length} semesters · Select a semester & subject`}
            </p>
          </div>

          {lockedProfile ? (
            onEditProfile && (
              <button
                type="button"
                className="pill-btn"
                onClick={onEditProfile}
                title="Change degree, semester, or specialization in your profile"
              >
                <SlidersHorizontal size={13} /> {deg.toUpperCase()} · Sem {semMeta?.roman ?? sem} · Change
              </button>
            )
          ) : (
            <div className="fc-deg-switch" role="group" aria-label="Degree filter">
              <button
                type="button"
                className={`pill-btn ${deg === 'bca' ? 'active' : ''}`}
                onClick={() => setGuestDeg('bca')}
              >
                BCA
              </button>
              <button
                type="button"
                className={`pill-btn ${deg === 'bba' ? 'active' : ''}`}
                onClick={() => setGuestDeg('bba')}
              >
                BBA
              </button>
            </div>
          )}
        </div>

        {!lockedProfile && (
          <div className="fc-sem-row" role="tablist" aria-label="Semester selector">
            {semList.map((s) => (
              <button
                key={s.sem}
                type="button"
                role="tab"
                aria-selected={sem === s.sem}
                className={`pill-btn ${sem === s.sem ? 'active' : ''}`}
                onClick={() => setGuestSem(s.sem)}
              >
                Sem {s.roman}
              </button>
            ))}
          </div>
        )}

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
          <p className="fc-sub">No flashcards available for this semester yet.</p>
        </div>
      )}
    </section>
  );
}
