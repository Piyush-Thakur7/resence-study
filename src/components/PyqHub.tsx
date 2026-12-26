import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Check,
  ChevronRight,
  Copy,
  Eye,
  FileArchive,
  FileText,
  Search,
  Share2,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type { DegreeKey } from '../lib/firebase';
import type { HonoursTrackKey, SpecializationKey } from '../data/syllabus';
import {
  ALL_PYQ_ENTRIES,
  OFFICIAL_PYQ_YEARS,
  getCatalogSubjects,
  getSemesterMetaList,
  type PaperTypeKey,
  type PyqEntry,
} from '../data/pyqCatalog';
import { PdfCanvasViewer } from './PdfCanvasViewer';
import { trackEvent } from '../lib/analytics';
import { useDebouncedValue } from '../lib/useDebouncedValue';
import { EmptyState } from './EmptyState';
import { useToast } from './ToastProvider';

const PYQ_PAGE_SIZE = 12;

interface PyqHubProps {
  initialDegree: DegreeKey;
  initialSemester: number;
  lockedProfile?: boolean;
  specialization?: SpecializationKey;
  honoursTrack?: HonoursTrackKey;
  onEditProfile?: () => void;
  onBack: () => void;
}

function readInitialPyqFilters(fallbackDegree: DegreeKey, fallbackSem: number) {
  if (typeof window === 'undefined') {
    return {
      degree: fallbackDegree,
      semester: fallbackSem,
      subjectId: 'ALL',
      paperTab: 'model-paper' as PaperTypeKey,
      year: 'ALL',
      search: '',
      paperId: '',
    };
  }
  const params = new URLSearchParams(window.location.search);
  const parts = window.location.pathname.replace(/\/+$/, '').split('/').filter(Boolean);
  const pathDeg = parts[0] === 'bba' || parts[0] === 'bca' ? (parts[0] as DegreeKey) : null;
  const pathSem = parts[1] === 'sem' && parts[2] ? Number(parts[2]) : NaN;

  const qDeg = params.get('deg');
  const degree: DegreeKey =
    qDeg === 'bba' || qDeg === 'bca' ? qDeg : pathDeg ?? fallbackDegree;

  const psemRaw = params.get('psem');
  let semester = !Number.isNaN(pathSem) && pathSem >= 1 && pathSem <= 8 ? pathSem : fallbackSem;
  if (psemRaw !== null && psemRaw !== '') {
    const n = Number(psemRaw);
    if (!Number.isNaN(n) && n >= 0 && n <= 8) semester = n;
  }

  const ptypeRaw = params.get('ptype');
  const paperTab: PaperTypeKey =
    ptypeRaw === 'official-pyq' || ptypeRaw === 'model-paper' ? ptypeRaw : 'model-paper';

  const subjectId = params.get('psub') || 'ALL';
  const year = params.get('pyear') || 'ALL';
  const search = params.get('pq') || '';
  const paperId = params.get('paper') || '';

  return { degree, semester, subjectId, paperTab, year, search, paperId };
}

function compactText(val: string): string {
  return val.toLowerCase().replace(/[^a-z0-9]/g, '');
}

const PYQ_SHORT_ALIASES: Record<string, string[]> = {
  'bca-3002t': ['dbms', 'sql', 'rdbms'],
  'bca-3001t': ['ps', 'stats', 'probability', 'statistics'],
  'bca-3003t': ['se', 'sdlc'],
  'bca-2002t': ['ds', 'dsa'],
  'bca-2003t': ['os'],
  'bca-2004t': ['oop', 'java'],
  'bca-2005t': ['wt', 'web'],
  'bca-4002t': ['cn', 'networks'],
  'bca-4003t': ['daa', 'algo'],
  'bca-1003t': ['iks'],
  'bca-1004t': ['pst', 'c'],
  'bca-1006t': ['evs'],
  'bca-2006t': ['ic', 'constitution'],
  'bba-vac101': ['evs'],
  'bba-vac201': ['ic', 'constitution'],
  'bba-cc101': ['ppm', 'pom'],
  'bba-cc303': ['hrm', 'hr'],
  'bba-sec301': ['mis', 'erp'],
};

export function PyqHub({
  initialDegree,
  initialSemester,
  lockedProfile = false,
  specialization,
  honoursTrack,
  onEditProfile,
  onBack,
}: PyqHubProps) {
  const { showToast } = useToast();
  const initState = useMemo(
    () => readInitialPyqFilters(initialDegree, initialSemester),
    [initialDegree, initialSemester]
  );

  const [guestDegree, setGuestDegree] = useState<DegreeKey>(initState.degree);
  const [paperTab, setPaperTab] = useState<PaperTypeKey>(initState.paperTab);
  const [guestSemester, setGuestSemester] = useState<number>(initState.semester);
  const degree: DegreeKey = lockedProfile ? initialDegree : guestDegree;
  const semester: number = lockedProfile ? initialSemester : guestSemester;
  const [subjectId, setSubjectId] = useState<string>(initState.subjectId);
  const [year, setYear] = useState<string>(initState.year);
  const [search, setSearch] = useState<string>(initState.search);
  const debouncedSearch = useDebouncedValue(search, 180);
  const [visibleLimit, setVisibleLimit] = useState<number>(PYQ_PAGE_SIZE);
  const [previewDoc, setPreviewDoc] = useState<PyqEntry | null>(() => {
    if (!initState.paperId) return null;
    return ALL_PYQ_ENTRIES.find((e) => e.id === initState.paperId) ?? null;
  });
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setVisibleLimit(PYQ_PAGE_SIZE);
  }, [degree, paperTab, semester, subjectId, year, debouncedSearch]);

  // Sync every selected filter & previewed paper into the browser URL so links reproduce exact state
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const semForPath = semester > 0 ? semester : Math.max(1, initialSemester);
    const params = new URLSearchParams();
    params.set('view', 'pyqs');
    if (paperTab !== 'model-paper') params.set('ptype', paperTab);
    if (semester === 0) params.set('psem', '0');
    if (subjectId !== 'ALL') params.set('psub', subjectId);
    if (year !== 'ALL') params.set('pyear', year);
    if (search.trim()) params.set('pq', search.trim());
    if (previewDoc) params.set('paper', previewDoc.id);

    const nextUrl = `/${degree}/sem/${semForPath}?${params.toString()}`;
    const currentUrl = `${window.location.pathname}${window.location.search}`;
    if (nextUrl !== currentUrl) {
      window.history.replaceState(null, '', nextUrl);
    }
  }, [degree, semester, subjectId, paperTab, year, search, previewDoc, initialSemester]);

  useEffect(() => {
    if (!previewDoc) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewDoc(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [previewDoc]);

  const semesters = useMemo(() => getSemesterMetaList(degree), [degree]);
  const subjectsForSem = useMemo(() => {
    const raw = getCatalogSubjects(degree, semester);
    if (!lockedProfile) return raw;
    return raw.filter((s) => {
      if (
        honoursTrack &&
        s.honoursTrack &&
        s.honoursTrack !== 'both' &&
        s.honoursTrack !== honoursTrack
      ) {
        return false;
      }
      if (
        degree === 'bca' &&
        specialization &&
        s.category === 'specialization' &&
        s.specialization !== specialization
      ) {
        return false;
      }
      return true;
    });
  }, [degree, semester, lockedProfile, honoursTrack, specialization]);

  const allowedSubjectIds = useMemo(
    () => (lockedProfile ? new Set(subjectsForSem.map((s) => s.id)) : null),
    [lockedProfile, subjectsForSem]
  );

  const activeSubjectObj = useMemo(
    () => subjectsForSem.find((s) => s.id === subjectId) ?? null,
    [subjectsForSem, subjectId]
  );

  const availableYears = useMemo(() => {
    if (paperTab === 'official-pyq') return OFFICIAL_PYQ_YEARS;
    return ['2026'];
  }, [paperTab]);

  const filteredEntries = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    const qCompact = compactText(debouncedSearch);
    return ALL_PYQ_ENTRIES.filter((item) => {
      if (item.degree !== degree) return false;
      if (item.paperType !== paperTab) return false;
      if (semester !== 0 && item.semester !== semester) return false;
      if (allowedSubjectIds && !allowedSubjectIds.has(item.subjectId)) return false;
      if (subjectId !== 'ALL' && item.subjectId !== subjectId) return false;
      if (year !== 'ALL' && item.year !== year) return false;
      if (q) {
        const hay = `${item.subjectCode} ${item.subjectTitle} ${item.title} ${item.tag} ${item.year}`.toLowerCase();
        const aliases = PYQ_SHORT_ALIASES[item.subjectId] ?? [];
        const matchesCompact = qCompact.length >= 2 && compactText(hay).includes(qCompact);
        const matchesAlias = aliases.some((a) => a === q || compactText(a) === qCompact);
        if (!hay.includes(q) && !matchesCompact && !matchesAlias) return false;
      }
      return true;
    });
  }, [degree, paperTab, semester, allowedSubjectIds, subjectId, year, debouncedSearch]);

  const paginatedEntries = useMemo(
    () => filteredEntries.slice(0, visibleLimit),
    [filteredEntries, visibleLimit]
  );
  const hasMoreEntries = filteredEntries.length > paginatedEntries.length;

  const officialCount = useMemo(
    () =>
      ALL_PYQ_ENTRIES.filter(
        (e) =>
          e.degree === degree &&
          e.paperType === 'official-pyq' &&
          (!lockedProfile || (e.semester === semester && (!allowedSubjectIds || allowedSubjectIds.has(e.subjectId))))
      ).length,
    [degree, lockedProfile, semester, allowedSubjectIds]
  );

  const modelCount = useMemo(
    () =>
      ALL_PYQ_ENTRIES.filter(
        (e) =>
          e.degree === degree &&
          e.paperType === 'model-paper' &&
          (!lockedProfile || (e.semester === semester && (!allowedSubjectIds || allowedSubjectIds.has(e.subjectId))))
      ).length,
    [degree, lockedProfile, semester, allowedSubjectIds]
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

  const buildPaperShareUrl = (item: PyqEntry) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://study.resence.in';
    const params = new URLSearchParams();
    params.set('view', 'pyqs');
    if (item.paperType !== 'model-paper') params.set('ptype', item.paperType);
    params.set('psub', item.subjectId);
    params.set('paper', item.id);
    return `${origin}/${item.degree}/sem/${item.semester}?${params.toString()}`;
  };

  const handleCopyLink = async (item: PyqEntry) => {
    const url = buildPaperShareUrl(item);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(item.id);
      showToast({
        title: 'Direct paper link copied',
        description: `${item.subjectCode} · ${item.title}`,
        tone: 'success',
      });
      window.setTimeout(() => setCopiedId((prev) => (prev === item.id ? null : prev)), 2200);
    } catch {
      window.prompt('Copy paper link:', url);
    }
  };

  const handleWhatsappShare = (item: PyqEntry) => {
    const url = buildPaperShareUrl(item);
    const msg = `${item.subjectCode} · ${item.subjectTitle} — ${item.title}\nSolved CCSU NEP paper on Resence Study:\n${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <section className="workspace app-fade">
      <div className="workspace-topbar">
        <div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '8px' }}>
            <button type="button" className="back-btn" style={{ marginBottom: 0 }} onClick={onBack}>
              <ArrowLeft size={14} /> Back to Subjects
            </button>

            <nav className="pyq-breadcrumb" aria-label="Model Papers Navigation Path">
              <span>RESENCE</span>
              <ChevronRight size={12} />
              <strong>{degree.toUpperCase()} Model Papers</strong>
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

          <h2 className="workspace-title">Model Papers &amp; Question Banks</h2>
          <p className="workspace-meta">
            CCSU NEP-pattern solved model papers and chapter question banks organized by degree, semester, and subject.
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
              <SlidersHorizontal size={13} /> {degree.toUpperCase()} · Sem {selectedSemMeta?.roman ?? semester} · Change
            </button>
          )
        ) : (
          <div className="degree-switch" role="group" aria-label="Select Program">
            <button
              type="button"
              className={`degree-tab ${degree === 'bca' ? 'active' : ''}`}
              onClick={() => {
                setGuestDegree('bca');
                setSubjectId('ALL');
              }}
            >
              BCA
            </button>
            <button
              type="button"
              className={`degree-tab ${degree === 'bba' ? 'active' : ''}`}
              onClick={() => {
                setGuestDegree('bba');
                setSubjectId('ALL');
              }}
            >
              BBA
            </button>
          </div>
        )}
      </div>

      {/* Paper Category Tabs (Model Papers first; University Reference Papers only when available) */}
      <div className="pyq-type-tabs" role="tablist" aria-label="Paper Category">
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
          <FileText size={15} /> Solved Model Papers &amp; Question Banks ({modelCount})
        </button>
        {officialCount > 0 && (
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
            <FileArchive size={15} /> CCSU Reference Papers ({officialCount})
          </button>
        )}
      </div>

      {/* Filters Toolbar */}
      <div className="panel-card pyq-filters-card">
        <div className="pyq-filters-grid">
          <div className="search-wrap" style={{ width: '100%' }}>
            <Search size={15} className="search-icon" />
            <input
              type="search"
              className="search-input"
              placeholder="Search subject, DBMS, BCA3002T, or paper title…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {!lockedProfile && (
            <select
              className="pyq-select"
              aria-label="Filter by Semester"
              value={semester}
              onChange={(e) => {
                setGuestSemester(Number(e.target.value));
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
          )}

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

          {availableYears.length > 1 && (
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
          )}
        </div>
      </div>

      {/* Results List */}
      {paperTab === 'official-pyq' && !hasAnyOfficialInScope ? (
        <div className="panel-card pyq-empty-card">
          <div className="pyq-empty-head">
            <AlertCircle size={18} />
            <h3>No University Reference Scans Published for Selected Scope</h3>
          </div>
          <p className="pyq-empty-copy">
            Many CCSU NEP 2020 courses are newly introduced without archived multi-year papers yet. Switch to <strong>Solved Model Papers &amp; Question Banks</strong> for complete CCSU-format papers.
          </p>
          <div style={{ marginTop: '10px' }}>
            <button
              type="button"
              className="download-syllabus-btn"
              onClick={() => {
                setPaperTab('model-paper');
                setYear('ALL');
              }}
            >
              Browse Solved Model Papers →
            </button>
          </div>
        </div>
      ) : filteredEntries.length === 0 ? (
        <EmptyState
          icon={FileArchive}
          title="No papers matched these filters"
          description={
            lockedProfile
              ? `Try clearing your search query or switching back to All Subjects for Semester ${selectedSemMeta?.roman ?? semester}.`
              : 'Try clearing your search query or switching to All Semesters to see every available paper.'
          }
          actionLabel="Reset filters"
          onAction={() => {
            setSearch('');
            if (!lockedProfile) setGuestSemester(0);
            setSubjectId('ALL');
            setYear('ALL');
          }}
        />
      ) : (
        <>
          <div className="pyq-results-grid">
            {paginatedEntries.map((item) => (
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

                <div className="pyq-card-actions" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                  {item.url ? (
                    <>
                      <button
                        type="button"
                        className="download-syllabus-btn pyq-preview-btn"
                        onClick={() => {
                          setPreviewDoc(item);
                          trackEvent('pdf_open', {
                            label: `${item.subjectCode} · ${item.title}`,
                            subjectCode: item.subjectCode,
                            degree: item.degree,
                            semester: item.semester,
                            path: item.url,
                          });
                        }}
                      >
                        <Eye size={15} /> Preview &amp; Download
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => void handleCopyLink(item)}
                        title="Copy direct shareable link"
                        aria-label={`Copy link for ${item.title}`}
                      >
                        {copiedId === item.id ? <Check size={14} /> : <Copy size={14} />}
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => handleWhatsappShare(item)}
                        title="Share on WhatsApp"
                        aria-label={`Share ${item.title} on WhatsApp`}
                      >
                        <Share2 size={14} />
                      </button>
                    </>
                  ) : (
                    <span className="type-badge">Pending Upload</span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {filteredEntries.length > PYQ_PAGE_SIZE && (
            <div className="rs-pagination-bar">
              <span className="rs-pagination-meta">
                Showing {paginatedEntries.length} of {filteredEntries.length} papers
              </span>
              {hasMoreEntries && (
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="pill-btn active"
                    onClick={() => setVisibleLimit((prev) => prev + PYQ_PAGE_SIZE)}
                  >
                    Load {Math.min(PYQ_PAGE_SIZE, filteredEntries.length - paginatedEntries.length)} more
                  </button>
                  <button
                    type="button"
                    className="pill-btn"
                    onClick={() => setVisibleLimit(filteredEntries.length)}
                  >
                    Show all
                  </button>
                </div>
              )}
            </div>
          )}
        </>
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
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="pill-btn"
                  onClick={() => void handleCopyLink(previewDoc)}
                >
                  {copiedId === previewDoc.id ? <Check size={13} /> : <Copy size={13} />}
                  {copiedId === previewDoc.id ? 'Copied' : 'Copy Link'}
                </button>
                <button
                  type="button"
                  className="pill-btn"
                  onClick={() => handleWhatsappShare(previewDoc)}
                >
                  <Share2 size={13} /> WhatsApp
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setPreviewDoc(null)}
                  aria-label="Close Paper Preview"
                >
                  <X size={16} />
                </button>
              </div>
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
