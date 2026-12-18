import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Clock, Play, RotateCcw, ShieldCheck, Shuffle, Trophy, XCircle } from 'lucide-react';
import type { MockQuestion } from '../data/sem1Mocks';
import { addStudySeconds, recordMockCompletion } from '../lib/studyProgress';
import { trackEvent } from '../lib/analytics';

interface MockTestPanelProps {
  subjectId: string;
  subjectTitle: string;
  questions: MockQuestion[];
}

function seededShuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = (seed + 1) * 9301 + 49297;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function MockTestPanel({ subjectId, subjectTitle, questions }: MockTestPanelProps) {
  const units = useMemo(() => Array.from(new Set(questions.map((q) => q.unit))), [questions]);
  const [unitFilter, setUnitFilter] = useState<string>('ALL');
  // Default strictly to deferred 'test' mode: evaluate only after submission
  const [mode, setMode] = useState<'test' | 'study'>('test');
  const [examSize, setExamSize] = useState<40 | 'ALL'>(() => (questions.length >= 40 ? 40 : 'ALL'));
  const [started, setStarted] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [attemptSeed, setAttemptSeed] = useState(() => Math.floor(Date.now() % 10000) + 1);

  const visibleQuestions = useMemo(() => {
    if (unitFilter !== 'ALL') {
      const unitPool = questions.filter((q) => q.unit === unitFilter);
      const shuffled = seededShuffle(unitPool, attemptSeed + unitFilter.length);
      return shuffled.slice(0, Math.min(40, shuffled.length));
    }

    if (examSize === 40 && questions.length >= 40) {
      // Stratified randomized 40-question paper balanced evenly across all units
      const perUnitLists = units.map((u, idx) =>
        seededShuffle(
          questions.filter((q) => q.unit === u),
          attemptSeed + idx * 131
        )
      );
      const picked: MockQuestion[] = [];
      let round = 0;
      while (picked.length < 40 && perUnitLists.some((list) => list.length > round)) {
        for (const list of perUnitLists) {
          if (list.length > round && picked.length < 40) {
            picked.push(list[round]);
          }
        }
        round += 1;
      }
      return seededShuffle(picked, attemptSeed + 77);
    }

    return seededShuffle(questions, attemptSeed);
  }, [questions, unitFilter, examSize, units, attemptSeed]);

  const [secondsLeft, setSecondsLeft] = useState(() => visibleQuestions.length * 60);

  useEffect(() => {
    setUnitFilter('ALL');
    setExamSize(questions.length >= 40 ? 40 : 'ALL');
    setStarted(false);
  }, [questions, subjectId]);

  useEffect(() => {
    setAnswers({});
    setSubmitted(false);
    setSecondsLeft(visibleQuestions.length * 60);
  }, [questions, unitFilter, mode, examSize, attemptSeed, visibleQuestions.length]);

  // Wall-clock timer during active test mode ONLY after clicking Start Test
  useEffect(() => {
    if (mode !== 'test' || !started || submitted || visibleQuestions.length === 0) return;
    const deadline = Date.now() + visibleQuestions.length * 60 * 1000;
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining === 0) {
        setSubmitted(true);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mode, started, submitted, visibleQuestions.length, attemptSeed]);

  // Track real active test time when visible
  useEffect(() => {
    if (submitted) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        addStudySeconds(subjectId, 15);
      }
    }, 15000);
    return () => window.clearInterval(timer);
  }, [subjectId, submitted]);

  const answeredCount = visibleQuestions.filter((q) => answers[q.id] !== undefined).length;
  const correctCount = visibleQuestions.filter((q) => answers[q.id] === q.correctIndex).length;
  const recordedRef = useRef<string | null>(null);

  useEffect(() => {
    const studyFinished =
      mode === 'study' && visibleQuestions.length > 0 && answeredCount === visibleQuestions.length;
    const testFinished = mode === 'test' && submitted && visibleQuestions.length > 0;
    if (testFinished || studyFinished) {
      const key = `${subjectId}-${unitFilter}-${mode}-${attemptSeed}-${answeredCount}-${correctCount}`;
      if (recordedRef.current !== key) {
        recordedRef.current = key;
        const pct = Math.round((correctCount / Math.max(visibleQuestions.length, 1)) * 100);
        recordMockCompletion(subjectId, pct);
        trackEvent('mock_submit', {
          label: `${subjectTitle} (${pct}%)`,
          subjectCode: subjectId.toUpperCase(),
        });
      }
    }
  }, [answeredCount, attemptSeed, correctCount, mode, subjectId, subjectTitle, submitted, unitFilter, visibleQuestions.length]);

  const unitBreakdown = useMemo(() => {
    const visibleUnits = Array.from(new Set(visibleQuestions.map((q) => q.unit)));
    return visibleUnits.map((u) => {
      const items = visibleQuestions.filter((q) => q.unit === u);
      const right = items.filter((q) => answers[q.id] === q.correctIndex).length;
      return { unit: u, total: items.length, right };
    });
  }, [visibleQuestions, answers]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleSelect = (questionId: string, optionIdx: number) => {
    if (mode === 'study') {
      setAnswers((prev) => (prev[questionId] !== undefined ? prev : { ...prev, [questionId]: optionIdx }));
    } else if (!submitted) {
      // In Test mode, let user change selection freely until final submission
      setAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
    }
  };

  const handleRetake = () => {
    setAnswers({});
    setSubmitted(false);
    setAttemptSeed((s) => s + 17);
    setStarted(true);
  };

  const pctScore = Math.round((correctCount / Math.max(visibleQuestions.length, 1)) * 100);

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
            {unitFilter === 'ALL'
              ? examSize === 40 && questions.length >= 40
                ? '40-Q Randomized Exam'
                : `Full Exam (${visibleQuestions.length} Qs)`
              : `${unitFilter} Test (${visibleQuestions.length} Qs)`}{' '}
            · {subjectTitle}
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
            {mode === 'test'
              ? 'Answers & explanations unlock after you submit. Retake draws a fresh randomized set.'
              : 'Instant answer check enabled for topic revision.'}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {mode === 'test' && (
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
              <Clock size={14} /> {started ? formatTime(secondsLeft) : `${formatTime(secondsLeft)} · Ready`}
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
            {mode === 'study' || submitted
              ? `Score: ${correctCount} / ${visibleQuestions.length}`
              : `Attempted: ${answeredCount} / ${visibleQuestions.length}`}
          </span>
          <button
            type="button"
            className="pill-btn"
            onClick={handleRetake}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <Shuffle size={14} /> New Set
          </button>
        </div>
      </div>

      {/* Scope (40-Q Mixed vs Unit-Wise) & Mode Switch */}
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {questions.length >= 40 && (
            <button
              type="button"
              className={`pill-btn ${unitFilter === 'ALL' && examSize === 40 ? 'active' : ''}`}
              onClick={() => {
                setUnitFilter('ALL');
                setExamSize(40);
              }}
            >
              40-Q Mixed Exam
            </button>
          )}
          <button
            type="button"
            className={`pill-btn ${unitFilter === 'ALL' && examSize === 'ALL' ? 'active' : ''}`}
            onClick={() => {
              setUnitFilter('ALL');
              setExamSize('ALL');
            }}
          >
            Full Bank ({questions.length})
          </button>
          {units.map((u) => (
            <button
              key={u}
              type="button"
              className={`pill-btn ${unitFilter === u ? 'active' : ''}`}
              onClick={() => setUnitFilter(u)}
            >
              {u}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '6px' }}>
          <button
            type="button"
            className={`pill-btn ${mode === 'test' ? 'active' : ''}`}
            onClick={() => setMode('test')}
          >
            Exam Mode
          </button>
          <button
            type="button"
            className={`pill-btn ${mode === 'study' ? 'active' : ''}`}
            onClick={() => setMode('study')}
          >
            Instant Check
          </button>
        </div>
      </div>

      {mode === 'test' && !started && (
        <div className="mock-intro-card">
          <div className="mock-intro-grid">
            <div className="mock-stat-box">
              <span>Questions</span>
              <strong>{visibleQuestions.length} MCQs</strong>
            </div>
            <div className="mock-stat-box">
              <span>Time Limit</span>
              <strong>{visibleQuestions.length} Minutes</strong>
            </div>
            <div className="mock-stat-box">
              <span>Marking Scheme</span>
              <strong>+1 Right · 0 Negative</strong>
            </div>
            <div className="mock-stat-box">
              <span>Evaluation</span>
              <strong>Shown After Submit</strong>
            </div>
          </div>

          <ul className="mock-intro-rules">
            <li>
              Questions are freshly drawn and randomized across{' '}
              <strong>{unitFilter === 'ALL' ? 'all available units' : unitFilter}</strong> on each attempt.
            </li>
            <li>You can switch answers freely before clicking Submit Test &amp; Evaluate.</li>
            <li>Prefer topic-by-topic learning without a timer? Switch to <strong>Instant Check</strong> above.</li>
          </ul>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              type="button"
              className="download-syllabus-btn"
              style={{ width: 'auto' }}
              onClick={() => {
                setSecondsLeft(visibleQuestions.length * 60);
                setStarted(true);
              }}
            >
              <Play size={15} fill="currentColor" /> Start Timed Test ({visibleQuestions.length} Qs)
            </button>
            <button
              type="button"
              className="pill-btn"
              onClick={() => setMode('study')}
            >
              <ShieldCheck size={14} /> Practice with Instant Check Instead
            </button>
          </div>
        </div>
      )}

      {mode === 'test' && started && submitted && (
        <div className="unit-box" style={{ display: 'grid', gap: '12px', borderColor: 'var(--accent, #2563eb)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '1rem' }}>
              <Trophy size={18} />
              Final Score: {correctCount} / {visibleQuestions.length} ({pctScore}%)
            </div>
            <button
              type="button"
              className="download-syllabus-btn"
              onClick={handleRetake}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <RotateCcw size={14} /> Retake (New Random Questions)
            </button>
          </div>

          {unitBreakdown.length > 1 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {unitBreakdown.map((item) => (
                <span key={item.unit} className="vbadge">
                  {item.unit}: {item.right}/{item.total}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {(mode === 'study' || started) && (
      <div style={{ display: 'grid', gap: '14px' }}>
        {visibleQuestions.map((q, idx) => {
          const picked = answers[q.id];
          const isAnswered = picked !== undefined;
          const showFeedback = mode === 'study' ? isAnswered : submitted;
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
                    background = 'rgba(37, 99, 235, 0.1)';
                  }

                  const lockBtn = mode === 'study' ? isAnswered : submitted;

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
      )}

      {mode === 'test' && started && !submitted && visibleQuestions.length > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
            {answeredCount === visibleQuestions.length
              ? 'All questions answered — ready to evaluate.'
              : `Attempted ${answeredCount} of ${visibleQuestions.length} questions. You can change choices or submit anytime.`}
          </span>
          <button
            type="button"
            className="download-syllabus-btn"
            onClick={() => setSubmitted(true)}
          >
            Submit Test &amp; Evaluate ({answeredCount}/{visibleQuestions.length})
          </button>
        </div>
      )}
    </div>
  );
}
