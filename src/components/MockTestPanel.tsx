import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Clock, RotateCcw, Trophy, XCircle } from 'lucide-react';
import type { MockQuestion } from '../data/sem1Mocks';
import { recordMockCompletion } from '../lib/studyProgress';

interface MockTestPanelProps {
  subjectId: string;
  subjectTitle: string;
  questions: MockQuestion[];
}

export function MockTestPanel({ subjectId, subjectTitle, questions }: MockTestPanelProps) {
  const units = useMemo(() => Array.from(new Set(questions.map((q) => q.unit))), [questions]);
  const [unitFilter, setUnitFilter] = useState<string>('ALL');
  const [mode, setMode] = useState<'practice' | 'timed' | 'timed40'>('practice');
  const isTimed = mode !== 'practice';
  const canRun40 = questions.length >= 40;
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [attemptId, setAttemptId] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(() => questions.length * 60);

  const visibleQuestions = useMemo(() => {
    if (mode === 'timed40') {
      // Balanced 40-question paper: round-robin across units, rotated per attempt
      const byUnit = units.map((u) => questions.filter((q) => q.unit === u));
      const picked: MockQuestion[] = [];
      let round = 0;
      while (picked.length < 40 && byUnit.some((list) => list.length > round)) {
        for (const list of byUnit) {
          if (list.length > round && picked.length < 40) {
            picked.push(list[(round + attemptId) % list.length]);
          }
        }
        round += 1;
      }
      return Array.from(new Map(picked.map((q) => [q.id, q])).values());
    }
    return unitFilter === 'ALL' ? questions : questions.filter((q) => q.unit === unitFilter);
  }, [questions, unitFilter, mode, units, attemptId]);

  useEffect(() => {
    setUnitFilter('ALL');
  }, [questions]);

  // Reset when switching subject, filter, or mode
  useEffect(() => {
    setAnswers({});
    setSubmitted(false);
    setSecondsLeft(visibleQuestions.length * 60);
  }, [questions, unitFilter, mode, visibleQuestions.length]);

  // Wall-clock countdown in timed mock mode
  useEffect(() => {
    if (!isTimed || submitted || visibleQuestions.length === 0) return;
    const deadline = Date.now() + visibleQuestions.length * 60 * 1000;
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining === 0) {
        setSubmitted(true);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isTimed, submitted, visibleQuestions.length, attemptId]);

  const answeredCount = visibleQuestions.filter((q) => answers[q.id] !== undefined).length;
  const correctCount = visibleQuestions.filter((q) => answers[q.id] === q.correctIndex).length;
  const recordedRef = useRef<string | null>(null);

  useEffect(() => {
    const allFullPracticeDone =
      mode === 'practice' &&
      unitFilter === 'ALL' &&
      visibleQuestions.length > 0 &&
      answeredCount === visibleQuestions.length;
    const timedDone = isTimed && submitted && visibleQuestions.length > 0;
    if (allFullPracticeDone || timedDone) {
      const key = `${subjectId}-${unitFilter}-${mode}-${answeredCount}-${correctCount}`;
      if (recordedRef.current !== key) {
        recordedRef.current = key;
        const pct = Math.round((correctCount / Math.max(visibleQuestions.length, 1)) * 100);
        recordMockCompletion(subjectId, pct);
      }
    }
  }, [answeredCount, correctCount, isTimed, mode, subjectId, submitted, unitFilter, visibleQuestions.length]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleSelect = (questionId: string, optionIdx: number) => {
    if (mode === 'practice') {
      setAnswers((prev) => (prev[questionId] !== undefined ? prev : { ...prev, [questionId]: optionIdx }));
    } else if (!submitted) {
      setAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
    }
  };

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
    setSecondsLeft(visibleQuestions.length * 60);
    setAttemptId((a) => a + 1);
  };

  return (
    <div className="panel-card" style={{ display: 'grid', gap: '16px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <div>
          <h3 style={{ margin: 0, fontSize: '1.05rem' }}>
            {mode === 'timed40'
              ? '40-Q Timed Mock (40 min)'
              : mode === 'timed'
              ? 'Timed Mock Test'
              : 'Topic / Unit Practice'}{' '}
            · {subjectTitle}
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
            {isTimed
              ? 'Answer all questions before submitting to view your score and explanations.'
              : 'Instant answer check with syllabus-verified explanations.'}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {isTimed && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                fontSize: '0.84rem',
                fontWeight: 600,
                padding: '6px 12px',
                borderRadius: '999px',
                background: 'var(--surface-subtle)',
              }}
            >
              <Clock size={14} /> {formatTime(secondsLeft)}
            </span>
          )}
          <span
            style={{
              fontSize: '0.84rem',
              fontWeight: 600,
              padding: '6px 12px',
              borderRadius: '999px',
              background: 'var(--surface-subtle)',
            }}
          >
            {mode === 'practice' || submitted
              ? `Score: ${correctCount} / ${visibleQuestions.length}`
              : `Answered: ${answeredCount} / ${visibleQuestions.length}`}
          </span>
          <button
            type="button"
            className="pill-btn"
            onClick={handleReset}
            disabled={answeredCount === 0 && !submitted}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <RotateCcw size={14} /> Reset
          </button>
        </div>
      </div>

      {/* Mode Switch + Unit Filter */}
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`pill-btn ${unitFilter === 'ALL' ? 'active' : ''}`}
            onClick={() => setUnitFilter('ALL')}
            disabled={mode === 'timed40'}
          >
            Full Subject ({questions.length})
          </button>
          {units.map((u) => (
            <button
              key={u}
              type="button"
              className={`pill-btn ${unitFilter === u ? 'active' : ''}`}
              onClick={() => setUnitFilter(u)}
              disabled={mode === 'timed40'}
            >
              {u}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '6px' }}>
          <button
            type="button"
            className={`pill-btn ${mode === 'practice' ? 'active' : ''}`}
            onClick={() => setMode('practice')}
          >
            Practice Mode
          </button>
          <button
            type="button"
            className={`pill-btn ${mode === 'timed' ? 'active' : ''}`}
            onClick={() => setMode('timed')}
          >
            Timed Mock
          </button>
          {canRun40 && (
            <button
              type="button"
              className={`pill-btn ${mode === 'timed40' ? 'active' : ''}`}
              onClick={() => setMode('timed40')}
            >
              40-Q Timed Mock
            </button>
          )}
        </div>
      </div>

      {isTimed && submitted && (
        <div
          className="unit-box"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            flexWrap: 'wrap',
            borderColor: 'var(--accent, #2563eb)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
            <Trophy size={18} />
            Result: {correctCount} / {visibleQuestions.length} (
            {Math.round((correctCount / Math.max(visibleQuestions.length, 1)) * 100)}%)
          </div>
          <span style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
            Review explanations below.
          </span>
        </div>
      )}

      <div style={{ display: 'grid', gap: '14px' }}>
        {visibleQuestions.map((q, idx) => {
          const picked = answers[q.id];
          const isAnswered = picked !== undefined;
          const showFeedback = mode === 'practice' ? isAnswered : submitted;
          const isCorrect = picked === q.correctIndex;

          return (
            <div
              key={q.id}
              className="unit-box"
              style={{ display: 'grid', gap: '10px', padding: '14px' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', alignItems: 'center' }}>
                <span className="vbadge">{q.unit}</span>
                {showFeedback && (
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      color: isCorrect ? '#16a34a' : '#dc2626',
                    }}
                  >
                    {isCorrect ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                    {isCorrect ? 'Correct' : isAnswered ? 'Incorrect' : 'Unanswered'}
                  </span>
                )}
              </div>

              <div style={{ fontWeight: 600, fontSize: '0.94rem', lineHeight: 1.45 }}>
                Q{idx + 1}. {q.question}
              </div>

              <div style={{ display: 'grid', gap: '8px' }}>
                {q.options.map((opt, optIdx) => {
                  const selected = picked === optIdx;
                  const rightOption = q.correctIndex === optIdx;
                  let borderColor = 'var(--border, rgba(127,127,127,0.25))';
                  let background = 'transparent';

                  if (showFeedback) {
                    if (rightOption) {
                      borderColor = '#16a34a';
                      background = 'rgba(22, 163, 74, 0.1)';
                    } else if (selected) {
                      borderColor = '#dc2626';
                      background = 'rgba(220, 38, 38, 0.1)';
                    }
                  } else if (selected) {
                    borderColor = 'var(--accent, #2563eb)';
                    background = 'rgba(37, 99, 235, 0.08)';
                  }

                  const lockBtn = mode === 'practice' ? isAnswered : submitted;

                  return (
                    <button
                      key={`${q.id}-${optIdx}`}
                      type="button"
                      disabled={lockBtn}
                      aria-pressed={selected}
                      onClick={() => handleSelect(q.id, optIdx)}
                      style={{
                        textAlign: 'left',
                        padding: '10px 12px',
                        borderRadius: '10px',
                        border: `1px solid ${borderColor}`,
                        background,
                        color: 'inherit',
                        fontSize: '0.88rem',
                        cursor: lockBtn ? 'default' : 'pointer',
                        display: 'flex',
                        gap: '8px',
                        alignItems: 'flex-start',
                      }}
                    >
                      <strong style={{ minWidth: '18px' }}>
                        {String.fromCharCode(65 + optIdx)}.
                      </strong>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {showFeedback && (
                <div
                  style={{
                    fontSize: '0.83rem',
                    color: 'var(--ink-muted)',
                    paddingTop: '4px',
                    borderTop: '1px dashed var(--border, rgba(127,127,127,0.2))',
                  }}
                >
                  <strong>Explanation:</strong> {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {isTimed && !submitted && visibleQuestions.length > 0 && (
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button
            type="button"
            className="download-syllabus-btn"
            onClick={() => setSubmitted(true)}
          >
            Submit Mock Test ({answeredCount}/{visibleQuestions.length})
          </button>
        </div>
      )}
    </div>
  );
}
