import { ArrowLeft, Brain } from 'lucide-react';
import { APTITUDE_QUESTIONS } from '../data/aptitudeQuestions';
import { MockTestPanel } from './MockTestPanel';

interface AptitudeHubProps {
  onBack: () => void;
}

export function AptitudeHub({ onBack }: AptitudeHubProps) {
  return (
    <section className="workspace app-fade">
      <div className="workspace-topbar">
        <div>
          <button type="button" className="back-btn" onClick={onBack}>
            <ArrowLeft size={14} /> Back to Subjects
          </button>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            <span className="code-badge">APTITUDE &amp; REASONING</span>
            <span className="type-badge">Placement &amp; Entrance Prep</span>
          </div>
          <h2 className="workspace-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Brain size={22} /> Aptitude &amp; Logical Reasoning
          </h2>
          <p className="workspace-meta">
            {APTITUDE_QUESTIONS.length} Verified Questions · 40-Q Randomized Exam &amp; Unit-Wise Tests (Score Evaluated on Submit)
          </p>
        </div>
      </div>

      <MockTestPanel
        subjectId="aptitude"
        subjectTitle="Aptitude & Logical Reasoning"
        questions={APTITUDE_QUESTIONS}
      />
    </section>
  );
}
