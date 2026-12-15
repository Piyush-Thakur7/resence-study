import { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { EVS_MCQS, EVS_MCQ_UNITS, type McqQuestion } from '../data/evsMcqs';

export function McqPractice() {
  const [unitFilter, setUnitFilter] = useState<'ALL' | McqQuestion['unit']>('ALL');
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const filteredQuestions = useMemo(
    () => (unitFilter === 'ALL' ? EVS_MCQS : EVS_MCQS.filter((q) => q.unit === unitFilter)),
    [unitFilter]
  );

  const answeredCount = filteredQuestions.filter((q) => answers[q.id] !== undefined).length;
  const correctCount = filteredQuestions.filter(
    (q) => answers[q.id] === q.correctIndex
  ).length;

  const handleSelect = (questionId: string, optionIdx: number) => {
    setAnswers((prev) => (prev[questionId] !== undefined ? prev : { ...prev, [questionId]: optionIdx }));
  };

  const handleReset = () => {
    if (unitFilter === 'ALL') {
      setAnswers({});
      return;
    }
    setAnswers((prev) => {
      const next = { ...prev };
      for (const q of filteredQuestions) delete next[q.id];
      return next;
    });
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
            Objective MCQ Practice (BCA 1006T · EVS)
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
            Syllabus-aligned questions for CCSU objective exam preparation.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <span
            style={{
              fontSize: '0.84rem',
              fontWeight: 600,
              padding: '6px 12px',
              borderRadius: '999px',
              background: 'var(--surface-2, rgba(127,127,127,0.1))',
            }}
          >
            Score: {correctCount} / {filteredQuestions.length} ({answeredCount} answered)
          </span>
          <button
            type="button"
            className="pill-btn"
            onClick={handleReset}
            disabled={answeredCount === 0}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <RotateCcw size={14} /> Reset
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <button
          type="button"
          className={`pill-btn ${unitFilter === 'ALL' ? 'active' : ''}`}
          onClick={() => setUnitFilter('ALL')}
        >
          All Units ({EVS_MCQS.length})
        </button>
        {EVS_MCQ_UNITS.map((unit) => (
          <button
            key={unit}
            type="button"
            className={`pill-btn ${unitFilter === unit ? 'active' : ''}`}
            onClick={() => setUnitFilter(unit)}
          >
            {unit}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gap: '14px' }}>
        {filteredQuestions.map((q, idx) => {
          const picked = answers[q.id];
          const isAnswered = picked !== undefined;
          const isCorrect = picked === q.correctIndex;

          return (
            <div
              key={q.id}
              className="unit-box"
              style={{ display: 'grid', gap: '10px', padding: '14px' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', alignItems: 'center' }}>
                <span className="vbadge">{q.unit}</span>
                {isAnswered && (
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
                    {isCorrect ? 'Correct' : 'Incorrect'}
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

                  if (isAnswered) {
                    if (rightOption) {
                      borderColor = '#16a34a';
                      background = 'rgba(22, 163, 74, 0.1)';
                    } else if (selected) {
                      borderColor = '#dc2626';
                      background = 'rgba(220, 38, 38, 0.1)';
                    }
                  }

                  return (
                    <button
                      key={`${q.id}-${optIdx}`}
                      type="button"
                      disabled={isAnswered}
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
                        cursor: isAnswered ? 'default' : 'pointer',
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

              {isAnswered && (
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
    </div>
  );
}
