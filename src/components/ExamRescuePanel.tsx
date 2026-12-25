import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Circle, Clock, Sparkles, Zap } from 'lucide-react';
import type { SubjectItem } from '../data/syllabus';
import type { ExamFormat } from '../lib/examFormat';
import type { TabKey } from './SubjectWorkspace';
import { useToast } from './ToastProvider';

type HorizonKey = '1h' | '3h' | '6h' | '1d';

interface RescueBlock {
  id: string;
  duration: string;
  title: string;
  detail: string;
  actionLabel: string;
  targetTab: TabKey;
}

interface ExamRescuePanelProps {
  subject: SubjectItem;
  semesterRoman: string;
  examFormat: ExamFormat;
  hasFlashcards: boolean;
  hasMock: boolean;
  onJumpTab: (tab: TabKey) => void;
}

const HORIZONS: { key: HorizonKey; label: string; subtitle: string }[] = [
  { key: '1h', label: '1 Hour', subtitle: 'Ultra-fast passing triage' },
  { key: '3h', label: '3 Hours', subtitle: 'Complete high-yield crash plan' },
  { key: '6h', label: '6 Hours', subtitle: 'All units + Model Paper drill' },
  { key: '1d', label: '1 Day', subtitle: 'Full mastery + timed mock revision' },
];

const STORAGE_KEY = 'resence_exam_rescue_done_v1';

function loadChecked(subjectId: string, horizon: HorizonKey): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Record<string, string[]>;
    return Array.isArray(parsed[`${subjectId}:${horizon}`])
      ? parsed[`${subjectId}:${horizon}`]
      : [];
  } catch {
    return [];
  }
}

function saveChecked(subjectId: string, horizon: HorizonKey, ids: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Record<string, string[]>) : {};
    parsed[`${subjectId}:${horizon}`] = ids;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
  } catch {
    // Ignore storage quota
  }
}

function buildPlan(
  subject: SubjectItem,
  horizon: HorizonKey,
  examFormat: ExamFormat,
  hasFlashcards: boolean,
  hasMock: boolean
): RescueBlock[] {
  const units = subject.unitNotes;
  const u1 = units[0]?.unit || 'Unit 1 · Core Foundations';
  const u2 = units[1]?.unit || 'Unit 2 · Core Methods & Rules';
  const u3 = units[2]?.unit || 'Unit 3 · Applied Problems';
  const u4 = units[3]?.unit || 'Unit 4 · Advanced & Long Answers';

  const u1Topics = units[0]?.topics || 'Key definitions and architecture basics';
  const u2Topics = units[1]?.topics || 'Core derivations, syntax, and comparison tables';
  const u3Topics = units[2]?.topics || 'Standard Section B & C worked examples';
  const u4Topics = units[3]?.topics || 'Final application topics & memory hooks';

  const topQuestions = subject.expectedQuestions.slice(0, 3).join(' · ') || 'Top Section C 15-mark questions';

  if (examFormat === 'objective-mcq' && hasMock) {
    if (horizon === '1h') {
      return [
        {
          id: 'r1',
          duration: '20 min',
          title: 'Quick Fact Notes Scan',
          detail: `Skim dates, statutes, and core terms: ${u1Topics}`,
          actionLabel: 'Open Quick Notes',
          targetTab: 'notes',
        },
        {
          id: 'r2',
          duration: '30 min',
          title: '40-Q Timed OMR Mock Drill',
          detail: 'Attempt the stratified 40-question MCQ exam and review explanations after submitting.',
          actionLabel: 'Launch MCQ Test',
          targetTab: 'mock',
        },
        {
          id: 'r3',
          duration: '10 min',
          title: 'Rapid Flashcard Recall',
          detail: 'Flip key terms and articles once before entering the exam hall.',
          actionLabel: 'Revise Cards',
          targetTab: hasFlashcards ? 'flashcards' : 'notes',
        },
      ];
    }
    if (horizon === '3h') {
      return [
        { id: 'r1', duration: '45 min', title: 'Complete Quick Notes Pass', detail: `${u1Topics}; ${u2Topics}`, actionLabel: 'Open Notes', targetTab: 'notes' },
        { id: 'r2', duration: '45 min', title: 'One-Shot Video Revision', detail: 'Watch the curated one-shot summary playlist inside the portal.', actionLabel: 'Watch Video', targetTab: 'videos' },
        { id: 'r3', duration: '40 min', title: 'Unit-Wise MCQ Accuracy Check', detail: 'Switch to Instant Check on weak units first.', actionLabel: 'Practice MCQs', targetTab: 'mock' },
        { id: 'r4', duration: '35 min', title: '40-Q Full Exam Simulation', detail: 'Submit all 40 questions and inspect unit breakdown.', actionLabel: 'Start Mock', targetTab: 'mock' },
        { id: 'r5', duration: '15 min', title: 'OMR Paper & Flashcard Review', detail: 'Check Solved OMR Model Paper & key articles.', actionLabel: 'Open Papers', targetTab: 'papers' },
      ];
    }
    return [
      { id: 'r1', duration: horizon === '6h' ? '90 min' : '2.5 hrs', title: `All Units Deep Reading + Video`, detail: `${u1Topics} -> ${u4}: ${u4Topics}`, actionLabel: 'Open Notes', targetTab: 'notes' },
      { id: 'r2', duration: horizon === '6h' ? '90 min' : '2.5 hrs', title: 'Full Bank Instant-Check Mastery', detail: 'Cover every unit question carefully and note tricky facts.', actionLabel: 'Practice Bank', targetTab: 'mock' },
      { id: 'r3', duration: horizon === '6h' ? '90 min' : '2 hrs', title: 'Two Timed 40-Q Random Tests', detail: 'Score 85%+ across randomized draws before exam day.', actionLabel: 'Launch 40-Q Test', targetTab: 'mock' },
      { id: 'r4', duration: horizon === '6h' ? '90 min' : '2 hrs', title: 'OMR Model Paper + Flashcards', detail: 'Solve printed OMR model paper & clear weak flashcards.', actionLabel: 'Open Model Paper', targetTab: 'papers' },
    ];
  }

  if (horizon === '1h') {
    return [
      {
        id: 'r1',
        duration: '20 min',
        title: 'Section A Core Definitions',
        detail: `Memorize crisp 4-line definitions & diagrams: ${u1Topics}`,
        actionLabel: 'Open Notes',
        targetTab: 'notes',
      },
      {
        id: 'r2',
        duration: '25 min',
        title: 'Top 3 Expected 15-Mark Answers',
        detail: `Outline subheadings, tables & diagrams for: ${topQuestions}`,
        actionLabel: 'Read Model Paper',
        targetTab: 'papers',
      },
      {
        id: 'r3',
        duration: '15 min',
        title: 'Flashcard Speed Recall',
        detail: 'Lock key formulas, comparisons, and memory cues before the exam.',
        actionLabel: hasFlashcards ? 'Flip Cards' : 'Open Guide',
        targetTab: hasFlashcards ? 'flashcards' : 'guide',
      },
    ];
  }

  if (horizon === '3h') {
    return [
      {
        id: 'r1',
        duration: '35 min',
        title: 'High-Yield Definitions & Core Architecture',
        detail: `${u1}: ${u1Topics}`,
        actionLabel: 'Read Unit 1',
        targetTab: 'notes',
      },
      {
        id: 'r2',
        duration: '40 min',
        title: 'Core Diagrams, Syntax & Worked Rules',
        detail: `${u2}: ${u2Topics}`,
        actionLabel: 'Open Notes',
        targetTab: 'notes',
      },
      {
        id: 'r3',
        duration: '35 min',
        title: 'Unit 3 Numerical / Application Mastery',
        detail: `${u3}: ${u3Topics}`,
        actionLabel: 'Watch Video',
        targetTab: 'videos',
      },
      {
        id: 'r4',
        duration: '30 min',
        title: 'Section C Long-Question Blueprints',
        detail: `Trace answers + diagrams for: ${topQuestions}`,
        actionLabel: 'Open Papers',
        targetTab: 'papers',
      },
      {
        id: 'r5',
        duration: '25 min',
        title: 'Model Paper Practice & Pattern Check',
        detail: 'Attempt 1 Section B + 2 Section C problems on paper from Model Paper 1.',
        actionLabel: 'Solved Papers',
        targetTab: 'papers',
      },
      {
        id: 'r6',
        duration: '15 min',
        title: 'Active Recall Flashcard Sweep',
        detail: 'Test yourself on every card and mark weak ones for morning review.',
        actionLabel: hasFlashcards ? '3D Flashcards' : 'Open Notes',
        targetTab: hasFlashcards ? 'flashcards' : 'notes',
      },
    ];
  }

  if (horizon === '6h') {
    return [
      {
        id: 'r1',
        duration: '90 min',
        title: 'Units 1 & 2 Complete Notes + Diagrams',
        detail: `${u1Topics} · ${u2Topics}`,
        actionLabel: 'Open Notes',
        targetTab: 'notes',
      },
      {
        id: 'r2',
        duration: '90 min',
        title: 'Units 3 & 4 Deep Dive + One-Shot Video',
        detail: `${u3Topics} · ${u4Topics}`,
        actionLabel: 'Watch Lectures',
        targetTab: 'videos',
      },
      {
        id: 'r3',
        duration: '75 min',
        title: 'Expected 15-Mark Problems + Numericals',
        detail: topQuestions,
        actionLabel: 'Model Papers',
        targetTab: 'papers',
      },
      {
        id: 'r4',
        duration: '75 min',
        title: 'Solved Model Paper 1 Timed Writing Drill',
        detail: 'Practice structure: Definition -> Diagram -> Worked Example -> Comparison Table.',
        actionLabel: 'Open Papers',
        targetTab: 'papers',
      },
      {
        id: 'r5',
        duration: '30 min',
        title: 'Full Flashcard Deck Final Lock-In',
        detail: 'Clear all cards in active recall until "Know It" reaches 100%.',
        actionLabel: hasFlashcards ? 'Start Flashcards' : 'Exam Blueprint',
        targetTab: hasFlashcards ? 'flashcards' : 'guide',
      },
    ];
  }

  return [
    {
      id: 'r1',
      duration: 'Session 1 (2.5 hrs)',
      title: 'Foundation First: Notes Unit 1 & Unit 2',
      detail: `${u1Topics} · ${u2Topics}`,
      actionLabel: 'Read Notes',
      targetTab: 'notes',
    },
    {
      id: 'r2',
      duration: 'Session 2 (2.5 hrs)',
      title: 'Application Mastery: Unit 3 & Unit 4 + Videos',
      detail: `${u3Topics} · ${u4Topics}`,
      actionLabel: 'Watch Lectures',
      targetTab: 'videos',
    },
    {
      id: 'r3',
      duration: 'Session 3 (2 hrs)',
      title: 'Solve Model Papers 1 & 2 (Section A–C)',
      detail: 'Simulate CCSU 75-mark answer layout with neat diagrams & memory cues.',
      actionLabel: 'Model Papers',
      targetTab: 'papers',
    },
    {
      id: 'r4',
      duration: 'Morning Before Exam (1 hr)',
      title: 'Fast Recall: Flashcards + Expected Questions',
      detail: topQuestions,
      actionLabel: hasFlashcards ? 'Flip Flashcards' : 'Open Notes',
      targetTab: hasFlashcards ? 'flashcards' : 'notes',
    },
  ];
}

export function ExamRescuePanel({
  subject,
  semesterRoman,
  examFormat,
  hasFlashcards,
  hasMock,
  onJumpTab,
}: ExamRescuePanelProps) {
  const { showToast } = useToast();
  const [horizon, setHorizon] = useState<HorizonKey>('3h');
  const [checkedIds, setCheckedIds] = useState<string[]>(() => loadChecked(subject.id, '3h'));
  const scopeRef = useRef(`${subject.id}:3h`);

  useEffect(() => {
    scopeRef.current = `${subject.id}:${horizon}`;
    setCheckedIds(loadChecked(subject.id, horizon));
  }, [subject.id, horizon]);

  const plan = useMemo(
    () => buildPlan(subject, horizon, examFormat, hasFlashcards, hasMock),
    [subject, horizon, examFormat, hasFlashcards, hasMock]
  );

  const toggleItem = (id: string, title?: string) => {
    const targetSubjectId = subject.id;
    const targetHorizon = horizon;
    const targetScope = `${targetSubjectId}:${targetHorizon}`;
    const prev = checkedIds;
    const wasChecked = prev.includes(id);
    const next = wasChecked ? prev.filter((x) => x !== id) : [...prev, id];
    setCheckedIds(next);
    saveChecked(targetSubjectId, targetHorizon, next);

    if (wasChecked) {
      showToast({
        title: 'Sprint step unmarked',
        description: title,
        tone: 'info',
        action: {
          label: 'Undo',
          onClick: () => {
            saveChecked(targetSubjectId, targetHorizon, prev);
            if (scopeRef.current === targetScope) {
              setCheckedIds(prev);
            }
          },
        },
      });
    }
  };

  const completedCount = plan.filter((b) => checkedIds.includes(b.id)).length;
  const activeHorizonMeta = HORIZONS.find((h) => h.key === horizon)!;

  return (
    <div className="rescue-shell">
      <div className="rescue-head">
        <div>
          <div className="rescue-kicker">
            <Zap size={14} /> EXAM RESCUE · KAL EXAM HAI
          </div>
          <h3 style={{ margin: '4px 0 2px', fontSize: '1.08rem' }}>
            {subject.title} · Semester {semesterRoman}
          </h3>
          <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
            How much time do you have left? Follow a structured step-by-step sprint using existing notes, papers &amp; flashcards.
          </p>
        </div>

        <span className="rescue-progress-pill">
          <Sparkles size={13} /> {completedCount} / {plan.length} Done
        </span>
      </div>

      <div className="rescue-horizons" role="tablist" aria-label="Time remaining before exam">
        {HORIZONS.map((h) => (
          <button
            key={h.key}
            type="button"
            role="tab"
            aria-selected={horizon === h.key}
            className={`rescue-horizon-btn ${horizon === h.key ? 'active' : ''}`}
            onClick={() => setHorizon(h.key)}
          >
            <strong>{h.label}</strong>
            <span>{h.subtitle}</span>
          </button>
        ))}
      </div>

      <div className="rescue-plan-header">
        <strong>Your {activeHorizonMeta.label} Preparation Plan</strong>
        <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
          Tap any step to mark complete, or launch that section directly
        </span>
      </div>

      <div className="rescue-steps">
        {plan.map((block) => {
          const done = checkedIds.includes(block.id);
          return (
            <div key={block.id} className={`rescue-step-card ${done ? 'done' : ''}`}>
              <button
                type="button"
                className="rescue-check-btn"
                aria-label={done ? `Unmark ${block.title}` : `Mark ${block.title} completed`}
                onClick={() => toggleItem(block.id, block.title)}
              >
                {done ? <CheckCircle2 size={18} /> : <Circle size={18} />}
              </button>

              <div className="rescue-step-body">
                <div className="rescue-step-top">
                  <span className="rescue-time-chip">
                    <Clock size={12} /> {block.duration}
                  </span>
                  <strong>{block.title}</strong>
                </div>
                <p>{block.detail}</p>
              </div>

              <button
                type="button"
                className="pill-btn"
                style={{ flexShrink: 0 }}
                onClick={() => onJumpTab(block.targetTab)}
              >
                {block.actionLabel} <ArrowRight size={13} />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
