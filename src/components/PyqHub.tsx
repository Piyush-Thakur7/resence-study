import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  ChevronRight,
  Eye,
  FileArchive,
  FileText,
  Search,
  X,
} from 'lucide-react';
import type { DegreeKey } from '../lib/firebase';
import {
  ALL_PYQ_ENTRIES,
  OFFICIAL_PYQ_YEARS,
  getCatalogSubjects,
  getSemesterMetaList,
  type PaperTypeKey,
  type PyqEntry,
} from '../data/pyqCatalog';
import { PdfCanvasViewer } from './PdfCanvasViewer';

interface PyqHubProps {
  initialDegree: DegreeKey;
  initialSemester: number;
  onBack: () => void;
}

export function PyqHub({ initialDegree, initialSemester, onBack }: PyqHubProps) {
  const [degree, setDegree] = useState<DegreeKey>(initialDegree);
  const [paperTab, setPaperTab] = useState<PaperTypeKey>('official-pyq');
  const [semester, setSemester] = useState<number>(initialSemester);
  const [subjectId, setSubjectId] = useState<string>('ALL');
  const [year, setYear] = useState<string>('ALL');
  const [search, setSearch] = useState<string>('');
  const [previewDoc, setPreviewDoc] = useState<PyqEntry | null>(null);

  useEffect(() => {
    if (!previewDoc) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewDoc(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [previewDoc]);

  const semesters = useMemo(() => getSemesterMetaList(degree), [degree]);
  const subjectsForSem = useMemo(() => getCatalogSubjects(degree, semester), [degree, semester]);

  const activeSubjectObj = useMemo(
    () => subjectsForSem.find((s) => s.id === subjectId) ?? null,
    [subjectsForSem, subjectId]
  );

  const availableYears = useMemo(() => {
    if (paperTab === 'official-pyq') return OFFICIAL_PYQ_YEARS;
    return ['2026'];
  }, [paperTab]);

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALL_PYQ_ENTRIES.filter((item) => {
      if (item.degree !== degree) return false;
      if (item.paperType !== paperTab) return false;
      if (semester !== 0 && item.semester !== semester) return false;
      if (subjectId !== 'ALL' && item.subjectId !== subjectId) return false;
      if (year !== 'ALL' && item.year !== year) return false;
      if (q) {
        const hay = `${item.subjectCode} ${item.subjectTitle} ${item.title} ${item.tag} ${item.year}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [degree, paperTab, semester, subjectId, year, search]);

  const officialCount = useMemo(
    () => ALL_PYQ_ENTRIES.filter((e) => e.degree === degree && e.paperType === 'official-pyq').length,
    [degree]
  );

  const modelCount = useMemo(
    () => ALL_PYQ_ENTRIES.filter((e) => e.degree === degree && e.paperType === 'model-paper').length,
    [degree]
  );

  const hasAnyOfficialInScope = useMemo(
    () =>
      ALL_PYQ_ENTRIES.some(
        (item) =>
          item.degree === degree &&
          item.paperType === 'official-pyq' &&
          (semester === 0 || item.semester === semester) &&
          (subjectId === 'ALL' || item.subjectId === subjectId)
      ),
    [degree, semester, subjectId]
  );

  const selectedSemMeta = semesters.find((s) => s.sem === semester);

  return (
    <section className="workspace app-fade">
      <div className="workspace-topbar">
        <div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '8px' }}>
            <button type="button" className="back-btn" style={{ marginBottom: 0 }} onClick={onBack}>
              <ArrowLeft size={14} /> Back to Dashboard
            </button>

            {/* Suggested Breadcrumb: RESENCE → PYQs → Semester → Subject → Year → Question Paper */}
            <nav className="pyq-breadcrumb" aria-label="PYQ Navigation Path">
              <span>RESENCE</span>
              <ChevronRight size={12} />
              <strong>PYQs</strong>
              <ChevronRight size={12} />
              <span>{semester === 0 ? 'All Semesters' : `Sem ${selectedSemMeta?.roman ?? semester}`}</span>
              {activeSubjectObj && (
                <>
                  <ChevronRight size={12} />
                  <span>{activeSubjectObj.code}</span>
                </>
              )}
              {year !== 'ALL' && (
                <>
                  <ChevronRight size={12} />
                  <span>{year}</span>
                </>
              )}
            </nav>
          </div>

          <h2 className="workspace-title">Previous Year &amp; Model Papers Archive</h2>
          <p className="workspace-meta">
            Organized by semester, subject, and year — official university PYQs kept strictly separate from model papers &amp; question banks.
          </p>
        </div>

        <div className="degree-switch" role="group" aria-label="Select Program">
          <button
            type="button"
            className={`degree-tab ${degree === 'bca' ? 'active' : ''}`}
            onClick={() => {
              setDegree('bca');
              setSubjectId('ALL');
            }}
          >
            BCA
          </button>
          <button
            type="button"
            className={`degree-tab ${degree === 'bba' ? 'active' : ''}`}
            onClick={() => {
              setDegree('bba');
              setSubjectId('ALL');
            }}
          >
            BBA
          </button>
        </div>
      </div>

      {/* Strict Paper Type Tabs */}
      <div className="pyq-type-tabs" role="tablist" aria-label="Paper Category">
        <button
          type="button"
          role="tab"
          aria-selected={paperTab === 'official-pyq'}
          className={`pyq-type-tab ${paperTab === 'official-pyq' ? 'active' : ''}`}
          onClick={() => {
            setPaperTab('official-pyq');
            setYear('ALL');
          }}
        >
          <FileArchive size={15} /> Official CCSU PYQs ({officialCount})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={paperTab === 'model-paper'}
          className={`pyq-type-tab ${paperTab === 'model-paper' ? 'active' : ''}`}
          onClick={() => {
            setPaperTab('model-paper');
            setYear('ALL');
          }}
        >
          <FileText size={15} /> Model Papers &amp; Question Banks ({modelCount})
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="panel-card pyq-filters-card">
        <div className="pyq-filters-grid">
          <div className="search-wrap" style={{ width: '100%' }}>
            <Search size={15} className="search-icon" />
            <input
              type="search"
              className="search-input"
              placeholder="Search subject, code, or paper title…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="pyq-select"
            aria-label="Filter by Semester"
            value={semester}
            onChange={(e) => {
              setSemester(Number(e.target.value));
              setSubjectId('ALL');
            }}
          >
            <option value={0}>All Semesters</option>
            {semesters.map((s) => (
              <option key={s.sem} value={s.sem}>
                Semester {s.roman} ({s.sem})
              </option>
            ))}
          </select>

          <select
            className="pyq-select"
            aria-label="Filter by Subject"
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
          >
            <option value="ALL">All Subjects ({subjectsForSem.length})</option>
            {subjectsForSem.map((s) => (
              <option key={s.id} value={s.id}>
                {s.code} · {s.title}
              </option>
            ))}
          </select>

          <select
            className="pyq-select"
            aria-label="Filter by Year"
            value={year}
            onChange={(e) => setYear(e.target.value)}
          >
            <option value="ALL">All Years</option>
            {availableYears.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results List */}
      {paperTab === 'official-pyq' && !hasAnyOfficialInScope ? (
        <div className="panel-card pyq-empty-card">
          <div className="pyq-empty-head">
            <AlertCircle size={18} />
            <h3>Verified Official {degree.toUpperCase()} PYQ PDFs (2022–2026) — Pending Archive Upload</h3>
          </div>
          <p className="pyq-empty-copy">
            Resence Study strictly separates <strong>official CCSU university exam scans</strong> from internal practice sets so you never mistake a model paper for an official question paper. Direct public university PDFs for these subjects are being verified and added progressively.
          </p>
          <div className="pyq-pending-grid">
            {(subjectId === 'ALL' ? subjectsForSem.slice(0, 6) : subjectsForSem.filter((s) => s.id === subjectId)).map(
              (sub) => (
                <div key={sub.id} className="pyq-pending-item">
                  <div className="pyq-meta-row">
                    <span className="code-badge">{sub.code}</span>
                    <span className="vbadge">Sem {sub.semester}</span>
                    <span className="vbadge">Official PYQ</span>
                  </div>
                  <div className="pyq-item-title">{sub.title}</div>
                  <div className="pyq-pending-foot">
                    <span>2022–2026 Scans: Verification Queue</span>
                    <button
                      type="button"
                      className="text-link-btn"
                      onClick={() => {
                        setPaperTab('model-paper');
                        setSemester(sub.semester);
                        setSubjectId(sub.id);
                        setYear('ALL');
                        setSearch('');
                      }}
                    >
                      View Model Paper →
                    </button>
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      ) : filteredEntries.length === 0 ? (
        <div className="panel-card">
          <p style={{ margin: 0, color: 'var(--ink-muted)' }}>
            No papers matched your selected filters. Try clearing your search or switching semesters.
          </p>
        </div>
      ) : (
        <div className="pyq-results-grid">
          {filteredEntries.map((item) => (
            <div key={item.id} className="pyq-paper-card">
              <div className="pyq-meta-row">
                <span className="code-badge">{item.subjectCode}</span>
                <span className="vbadge">Sem {item.semester}</span>
                <span className="vbadge playlist">{item.year}</span>
                <span className="vbadge oneshot">{item.paperTypeLabel}</span>
              </div>

              <h3 className="pyq-item-title">{item.title}</h3>
              <p className="pyq-item-sub">
                <BookOpen size={13} style={{ verticalAlign: '-2px', marginRight: '5px' }} />
                {item.subjectTitle} · {item.tag}
              </p>

              <div className="pyq-card-actions">
                {item.url ? (
                  <button
                    type="button"
                    className="download-syllabus-btn pyq-preview-btn"
                    onClick={() => setPreviewDoc(item)}
                  >
                    <Eye size={15} /> Preview &amp; Download PDF
                  </button>
                ) : (
                  <span className="type-badge">Pending Upload</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* PDF Preview + Download Modal */}
      {previewDoc && previewDoc.url && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewDoc(null);
          }}
        >
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-label={`${previewDoc.subjectCode} ${previewDoc.title}`}
          >
            <div className="modal-header">
              <div>
                <strong style={{ fontSize: '1rem' }}>
                  {previewDoc.subjectCode} — {previewDoc.title}
                </strong>
                <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                  {previewDoc.degree.toUpperCase()} · Semester {previewDoc.semester} · {previewDoc.year} ·{' '}
                  {previewDoc.paperTypeLabel}
                </div>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setPreviewDoc(null)}
                aria-label="Close Paper Preview"
              >
                <X size={16} />
              </button>
            </div>
            <div className="modal-body">
              <PdfCanvasViewer
                docs={[{ title: previewDoc.title, tag: previewDoc.paperTypeLabel, url: previewDoc.url }]}
                allowDownload={true}
                downloadFileName={`${previewDoc.subjectCode.replace(/\s+/g, '_')}_${previewDoc.year}_${previewDoc.paperTypeLabel.replace(/\s+/g, '_')}.pdf`}
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
