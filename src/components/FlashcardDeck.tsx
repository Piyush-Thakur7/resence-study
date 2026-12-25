import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Layers,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import type { FlashcardItem } from '../data/sem1Flashcards';
import {
  clearFlashcardMap,
  getFlashcardMap,
  restoreFlashcardMap,
  setFlashcardStatus,
  type FlashcardStatus,
} from '../lib/studyProgress';
import { useToast } from './ToastProvider';

interface FlashcardDeckProps {
  subjectId: string;
  subjectTitle: string;
  cards: FlashcardItem[];
}

export function FlashcardDeck({ subjectId, subjectTitle, cards }: FlashcardDeckProps) {
  const { showToast } = useToast();
  const units = useMemo(() => Array.from(new Set(cards.map((c) => c.unit))), [cards]);
  const [unitFilter, setUnitFilter] = useState<string>('ALL');
  const [queueFilter, setQueueFilter] = useState<'all' | 'revise'>('all');
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [statusMap, setStatusMap] = useState<Record<string, FlashcardStatus>>(() =>
    getFlashcardMap(subjectId)
  );
  const timerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    clearTimer();
    setUnitFilter('ALL');
    setQueueFilter('all');
    setIndex(0);
    setFlipped(false);
    setStatusMap(getFlashcardMap(subjectId));
    return clearTimer;
  }, [subjectId, cards, clearTimer]);

  const unitCards = useMemo(
    () => (unitFilter === 'ALL' ? cards : cards.filter((c) => c.unit === unitFilter)),
    [cards, unitFilter]
  );

  const reviseCards = useMemo(
    () => unitCards.filter((c) => statusMap[c.id] === 'revise'),
    [unitCards, statusMap]
  );

  const visibleCards = useMemo(
    () => (queueFilter === 'revise' && reviseCards.length > 0 ? reviseCards : unitCards),
    [queueFilter, reviseCards, unitCards]
  );

  useEffect(() => {
    clearTimer();
    setIndex(0);
    setFlipped(false);
  }, [unitFilter, queueFilter, clearTimer]);

  const safeIndex = Math.min(index, Math.max(visibleCards.length - 1, 0));
  const current = visibleCards[safeIndex] ?? visibleCards[0];

  const knownCount = unitCards.filter((c) => statusMap[c.id] === 'known').length;
  const reviseCount = reviseCards.length;
  const masteryPct =
    unitCards.length > 0 ? Math.round((knownCount / unitCards.length) * 100) : 0;

  const goPrev = useCallback(() => {
    clearTimer();
    if (visibleCards.length === 0) return;
    setFlipped(false);
    setIndex((i) => (i <= 0 ? visibleCards.length - 1 : i - 1));
  }, [visibleCards.length, clearTimer]);

  const goNext = useCallback(() => {
    clearTimer();
    if (visibleCards.length === 0) return;
    setFlipped(false);
    setIndex((i) => (i + 1) % visibleCards.length);
  }, [visibleCards.length, clearTimer]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector('.modal-backdrop')) return;
      const target = e.target as HTMLElement | null;
      if (target) {
        if (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
        const interactive = target.closest('button, a');
        if (e.code === 'Space' && interactive && !interactive.classList.contains('fc-card')) {
          return;
        }
      }
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === 'ArrowRight') {
        goNext();
      } else if (e.key === 'ArrowLeft') {
        goPrev();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goNext, goPrev]);

  if (!current) return null;

  const markCard = (status: FlashcardStatus) => {
    clearTimer();
    const wasInReviseQueue = queueFilter === 'revise';
    const nextStatus = statusMap[current.id] === status ? null : status;
    const updated = setFlashcardStatus(subjectId, current.id, nextStatus);
    setStatusMap(updated);

    const remainingRevise = unitCards.filter((c) => updated[c.id] === 'revise').length;
    if (wasInReviseQueue && remainingRevise === 0) {
      setQueueFilter('all');
      setIndex(0);
      setFlipped(false);
      return;
    }

    // If removed from revise queue (marked known or cleared), stay at safeIndex (next card slides in)
    if (wasInReviseQueue && nextStatus !== 'revise') {
      setFlipped(false);
      setIndex((i) => Math.min(i, Math.max(remainingRevise - 1, 0)));
      return;
    }

    if (nextStatus !== null && visibleCards.length > 1) {
      const len = visibleCards.length;
      timerRef.current = window.setTimeout(() => {
        setFlipped(false);
        setIndex((i) => (i + 1) % len);
      }, 180);
    }
  };

  const currentStatus = statusMap[current.id];

  return (
    <div className="panel-card fc-shell">
      <div className="fc-header">
        <div>
          <h3 className="fc-title">Flashcards · {subjectTitle}</h3>
          <p className="fc-sub">
            Click card or press <kbd>Space</kbd> to flip · Group by unit &amp; track what needs revision.
          </p>
        </div>

        <div className="fc-stats-pills">
          <span className="fc-stat-chip known">
            <CheckCircle2 size={13} /> Known: {knownCount}/{unitCards.length}
          </span>
          <span className="fc-stat-chip revise">
            <RefreshCw size={13} /> Revise: {reviseCount}
          </span>
        </div>
      </div>

      {/* Animated Mastery Progress Bar */}
      <div className="fc-progress-wrap" aria-label={`Mastery ${masteryPct}%`}>
        <div className="fc-progress-track">
          <div className="fc-progress-fill" style={{ width: `${masteryPct}%` }} />
        </div>
        <span className="fc-progress-label">{masteryPct}% mastered</span>
      </div>

      {/* Unit & Queue Filters */}
      <div className="fc-filters-row">
        <div className="fc-unit-pills">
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

        {reviseCount > 0 && (
          <div className="fc-queue-toggle">
            <button
              type="button"
              className={`pill-btn ${queueFilter === 'all' ? 'active' : ''}`}
              onClick={() => setQueueFilter('all')}
            >
              All ({unitCards.length})
            </button>
            <button
              type="button"
              className={`pill-btn ${queueFilter === 'revise' ? 'active' : ''}`}
              onClick={() => setQueueFilter('revise')}
            >
              Revise Again ({reviseCount})
            </button>
          </div>
        )}
      </div>

      {/* 3D Flip Scene */}
      <div className="fc-scene">
        <button
          type="button"
          className={`fc-card ${flipped ? 'is-flipped' : ''}`}
          onClick={() => setFlipped((f) => !f)}
          aria-pressed={flipped}
        >
          {/* Front Face */}
          <div className="fc-face fc-face-front" aria-hidden={flipped}>
            <div className="fc-face-top">
              <div className="fc-meta-badges">
                <span className="vbadge playlist">{current.unit}</span>
                {current.topic && <span className="vbadge">{current.topic}</span>}
                {currentStatus && (
                  <span className={`fc-card-status ${currentStatus}`}>
                    {currentStatus === 'known' ? 'Known' : 'Revise Again'}
                  </span>
                )}
              </div>
              <span className="fc-counter">
                PROMPT · {safeIndex + 1} / {visibleCards.length}
              </span>
            </div>

            <div className="fc-prompt-text">{current.front}</div>

            <div className="fc-hint">
              <Layers size={13} /> Tap to flip &amp; reveal answer
            </div>
          </div>

          {/* Back Face */}
          <div className="fc-face fc-face-back" aria-hidden={!flipped}>
            <div className="fc-face-top">
              <div className="fc-meta-badges">
                <span className="vbadge oneshot">{current.unit}</span>
                {current.topic && <span className="vbadge">{current.topic}</span>}
              </div>
              <span className="fc-counter">
                ANSWER · {safeIndex + 1} / {visibleCards.length}
              </span>
            </div>

            <div className="fc-answer-text">{current.back}</div>

            <div className="fc-hint">
              <RotateCcw size={13} /> Tap to flip back · Mark “Know It” or “Revise Again” below
            </div>
          </div>
        </button>
      </div>

      {/* Action Controls */}
      <div className="fc-actions-bar">
        <div className="fc-nav-group">
          <button type="button" className="pill-btn" onClick={goPrev}>
            <ChevronLeft size={15} /> Prev
          </button>
          <button type="button" className="pill-btn" onClick={goNext}>
            Next <ChevronRight size={15} />
          </button>
        </div>

        <div className="fc-study-group">
          <button
            type="button"
            className={`fc-action-btn revise ${currentStatus === 'revise' ? 'is-selected' : ''}`}
            onClick={() => markCard('revise')}
          >
            <RefreshCw size={14} /> Revise Again
          </button>
          <button
            type="button"
            className={`fc-action-btn know ${currentStatus === 'known' ? 'is-selected' : ''}`}
            onClick={() => markCard('known')}
          >
            <CheckCircle2 size={14} /> Know It
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => {
              const snapshot = { ...statusMap };
              clearTimer();
              clearFlashcardMap(subjectId);
              setStatusMap({});
              setQueueFilter('all');
              setIndex(0);
              setFlipped(false);
              showToast({
                title: 'Flashcard progress reset',
                description: `${subjectTitle} deck cleared.`,
                tone: 'info',
                action: {
                  label: 'Undo',
                  onClick: () => {
                    restoreFlashcardMap(subjectId, snapshot);
                    setStatusMap(snapshot);
                  },
                },
              });
            }}
            disabled={Object.keys(statusMap).length === 0}
            title="Reset progress for this subject"
            aria-label="Reset progress"
          >
            <RotateCcw size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
