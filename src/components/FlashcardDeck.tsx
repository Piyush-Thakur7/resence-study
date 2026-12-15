import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, RotateCcw, Sparkles } from 'lucide-react';
import type { FlashcardItem } from '../data/sem1Flashcards';

interface FlashcardDeckProps {
  subjectTitle: string;
  cards: FlashcardItem[];
}

export function FlashcardDeck({ subjectTitle, cards }: FlashcardDeckProps) {
  const units = useMemo(() => Array.from(new Set(cards.map((c) => c.unit))), [cards]);
  const [unitFilter, setUnitFilter] = useState<string>('ALL');
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [mastered, setMastered] = useState<Record<string, boolean>>({});

  const visibleCards = useMemo(
    () => (unitFilter === 'ALL' ? cards : cards.filter((c) => c.unit === unitFilter)),
    [cards, unitFilter]
  );

  useEffect(() => {
    setUnitFilter('ALL');
    setMastered({});
    setIndex(0);
    setFlipped(false);
  }, [cards]);

  useEffect(() => {
    setIndex(0);
    setFlipped(false);
  }, [unitFilter]);

  const current = visibleCards[index] ?? visibleCards[0];
  const masteredCount = visibleCards.filter((c) => mastered[c.id]).length;

  if (!current) return null;

  const goPrev = () => {
    setFlipped(false);
    setIndex((i) => (i === 0 ? visibleCards.length - 1 : i - 1));
  };

  const goNext = () => {
    setFlipped(false);
    setIndex((i) => (i + 1) % visibleCards.length);
  };

  const toggleMastered = () => {
    setMastered((prev) => ({ ...prev, [current.id]: !prev[current.id] }));
  };

  return (
    <div className="panel-card" style={{ display: 'grid', gap: '16px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '10px',
          flexWrap: 'wrap',
        }}
      >
        <div>
          <h3 style={{ margin: 0, fontSize: '1.05rem' }}>
            Unit-Wise Flashcards · {subjectTitle}
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
            Tap the card to flip between prompt and syllabus-verified answer.
          </p>
        </div>
        <span
          style={{
            fontSize: '0.82rem',
            fontWeight: 600,
            padding: '5px 12px',
            borderRadius: '999px',
            background: 'var(--surface-2, rgba(127,127,127,0.1))',
          }}
        >
          Mastered: {masteredCount} / {visibleCards.length}
        </span>
      </div>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <button
          type="button"
          className={`pill-btn ${unitFilter === 'ALL' ? 'active' : ''}`}
          onClick={() => setUnitFilter('ALL')}
        >
          All Units ({cards.length})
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

      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-label={flipped ? 'Show question front' : 'Flip card to reveal answer'}
        style={{
          textAlign: 'left',
          padding: '24px 20px',
          minHeight: '190px',
          borderRadius: '14px',
          border: `1px solid ${flipped ? 'var(--accent, #2563eb)' : 'var(--border, rgba(127,127,127,0.25))'}`,
          background: flipped
            ? 'rgba(37, 99, 235, 0.06)'
            : 'var(--surface-2, rgba(127,127,127,0.05))',
          color: 'inherit',
          cursor: 'pointer',
          display: 'grid',
          alignContent: 'space-between',
          gap: '14px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
          <span className="vbadge">{current.unit}</span>
          <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', fontWeight: 600 }}>
            {flipped ? 'ANSWER' : 'PROMPT'} · {index + 1} / {visibleCards.length}
          </span>
        </div>

        <div style={{ fontSize: flipped ? '0.96rem' : '1.05rem', fontWeight: flipped ? 500 : 600, lineHeight: 1.5 }}>
          {flipped ? current.back : current.front}
        </div>

        <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <Sparkles size={13} /> Click to {flipped ? 'view prompt' : 'reveal answer'}
        </div>
      </button>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button type="button" className="pill-btn" onClick={goPrev}>
            <ChevronLeft size={15} /> Prev
          </button>
          <button type="button" className="pill-btn" onClick={goNext}>
            Next <ChevronRight size={15} />
          </button>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`pill-btn ${mastered[current.id] ? 'active' : ''}`}
            onClick={toggleMastered}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <CheckCircle2 size={14} />
            {mastered[current.id] ? 'Mastered' : 'Mark Mastered'}
          </button>
          <button
            type="button"
            className="pill-btn"
            onClick={() => {
              setMastered({});
              setIndex(0);
              setFlipped(false);
            }}
            disabled={Object.keys(mastered).length === 0}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <RotateCcw size={14} /> Reset
          </button>
        </div>
      </div>
    </div>
  );
}
