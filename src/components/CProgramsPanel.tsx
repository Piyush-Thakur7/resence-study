import { useMemo, useState } from 'react';
import { Check, Code2, Copy, Terminal, AlertTriangle, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  C_PROGRAMS,
  C_PROGRAM_CATEGORIES,
  type CProgramCategory,
} from '../data/cPrograms';
import { FlowchartDiagram } from './FlowchartDiagram';

export function CProgramsPanel() {
  const [category, setCategory] = useState<CProgramCategory | 'all'>('all');
  const [selectedId, setSelectedId] = useState<string>(C_PROGRAMS[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(
    () => (category === 'all' ? C_PROGRAMS : C_PROGRAMS.filter((p) => p.category === category)),
    [category]
  );

  const active = useMemo(
    () => filtered.find((p) => p.id === selectedId) ?? filtered[0] ?? C_PROGRAMS[0],
    [filtered, selectedId]
  );

  const activeIndex = filtered.findIndex((p) => p.id === active.id);

  const handleCopy = async (code: string, id: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <div className="cprog-shell">
      <div className="panel-card cprog-header-card">
        <div className="cprog-top-row">
          <div>
            <span className="eyebrow">BCA 1004T · Practical &amp; Theory Exam Library</span>
            <h3 style={{ margin: '4px 0 4px', fontSize: '1.18rem' }}>
              20 Important C Programs, Algorithms &amp; Flowcharts
            </h3>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
              Every program pairs its problem statement, logic, numbered algorithm, matching standard-symbol flowchart, compilable C code, sample I/O, and edge cases on the same page.
            </p>
          </div>
        </div>

        <div className="cprog-cat-bar" role="tablist" aria-label="C Program Categories">
          {C_PROGRAM_CATEGORIES.map((cat) => (
            <button
              key={cat.key}
              type="button"
              role="tab"
              aria-selected={category === cat.key}
              className={`pill-btn ${category === cat.key ? 'active' : ''}`}
              onClick={() => {
                setCategory(cat.key);
                const firstInCat =
                  cat.key === 'all'
                    ? C_PROGRAMS[0]
                    : C_PROGRAMS.find((p) => p.category === cat.key);
                if (firstInCat) setSelectedId(firstInCat.id);
              }}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="cprog-pill-grid" aria-label="Select a C Program">
          {filtered.map((prog) => {
            const isSelected = prog.id === active.id;
            return (
              <button
                key={prog.id}
                type="button"
                className={`cprog-selector-btn ${isSelected ? 'active' : ''}`}
                onClick={() => setSelectedId(prog.id)}
              >
                <span className="cprog-num">{String(prog.number).padStart(2, '0')}</span>
                <span className="cprog-selector-title">{prog.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Program Full Detail (Algorithm + Flowchart + Code + Sample I/O + Edge Cases on ONE page) */}
      <article className="panel-card cprog-detail" aria-label={`Program ${active.number}: ${active.title}`}>
        <div className="cprog-detail-head">
          <div>
            <div className="cprog-meta-row">
              <span className="code-badge">Program #{active.number}</span>
              <span className="type-badge">
                {active.category === 'number'
                  ? 'Number-Based'
                  : active.category === 'array'
                  ? 'Array-Based'
                  : 'Matrix-Based'}
              </span>
              <span className="cprog-unit-tag">{active.unitRef}</span>
            </div>
            <h4 className="cprog-title">{active.title}</h4>
            <p className="cprog-problem">{active.problemStatement}</p>
          </div>

          <div className="cprog-nav-arrows">
            <button
              type="button"
              className="icon-btn"
              disabled={activeIndex <= 0}
              onClick={() => {
                if (activeIndex > 0) setSelectedId(filtered[activeIndex - 1].id);
              }}
              aria-label="Previous program"
              title="Previous program"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="cprog-counter">
              {activeIndex + 1} / {filtered.length}
            </span>
            <button
              type="button"
              className="icon-btn"
              disabled={activeIndex >= filtered.length - 1}
              onClick={() => {
                if (activeIndex < filtered.length - 1) setSelectedId(filtered[activeIndex + 1].id);
              }}
              aria-label="Next program"
              title="Next program"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Logic & Optional Digit Processing Clarification */}
        <div className="cprog-logic-box">
          <h5>Logic &amp; Approach</h5>
          <p>{active.logic}</p>
          {active.digitNote && (
            <div className="cprog-digit-note">
              <strong>Digit-Processing Note:</strong> {active.digitNote}
            </div>
          )}
        </div>

        {/* Algorithm + Embedded Flowchart Side-by-Side (stacks cleanly on mobile) */}
        <div className="cprog-algo-flow-grid">
          <div className="cprog-algo-card">
            <h5>Numbered Algorithm</h5>
            <ol className="cprog-algo-list">
              {active.algorithm.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </div>

          <FlowchartDiagram spec={active.flowchart} />
        </div>

        {/* Complete Compilable C Source Code */}
        <div className="cprog-code-wrap">
          <div className="cprog-code-head">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}>
              <Code2 size={15} /> Complete Compilable C Program (C99/C11)
            </span>
            <button
              type="button"
              className="pill-btn"
              onClick={() => handleCopy(active.code, active.id)}
              style={{ padding: '5px 11px', fontSize: '0.78rem' }}
            >
              {copiedId === active.id ? (
                <>
                  <Check size={13} /> Copied
                </>
              ) : (
                <>
                  <Copy size={13} /> Copy C Code
                </>
              )}
            </button>
          </div>
          <pre className="cprog-pre">
            <code>{active.code}</code>
          </pre>
        </div>

        {/* Sample Input / Output + Edge Cases */}
        <div className="cprog-io-edge-grid">
          <div className="cprog-io-card">
            <h5>
              <Terminal size={14} /> Sample Input &amp; Output
            </h5>
            <div className="cprog-io-list">
              {active.sampleIO.map((sample, idx) => (
                <div key={idx} className="cprog-io-item">
                  <span className="cprog-io-label">{sample.label}</span>
                  <div className="cprog-io-pair">
                    <div>
                      <span className="cprog-io-key">Input:</span>
                      <code>{sample.input}</code>
                    </div>
                    <div>
                      <span className="cprog-io-key">Output:</span>
                      <code>{sample.output}</code>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="cprog-edge-card">
            <h5>
              <AlertTriangle size={14} /> Edge Cases &amp; Boundaries
            </h5>
            <ul className="cprog-edge-list">
              {active.edgeCases.map((edge, idx) => (
                <li key={idx}>{edge}</li>
              ))}
            </ul>
          </div>
        </div>
      </article>
    </div>
  );
}
