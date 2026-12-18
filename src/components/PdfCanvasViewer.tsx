import { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import {
  Bookmark,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  Lock,
  Maximize2,
  Minimize2,
  Moon,
  RefreshCw,
  Sun,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { trackEvent } from '../lib/analytics';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

export interface ViewOnlyDoc {
  title: string;
  tag?: string;
  url: string;
}

interface PdfCanvasViewerProps {
  docs: ViewOnlyDoc[];
  allowDownload?: boolean;
  downloadFileName?: string;
  onPageProgress?: (pageNum: number, numPages: number) => void;
}

interface StoredDocState {
  lastPage?: number;
  bookmarks?: number[];
}

interface ReaderPrefs {
  fontSize: number;
  nightMode: boolean;
  docs: Record<string, StoredDocState>;
}

interface ExtractedBlock {
  kind: 'heading' | 'bullet' | 'paragraph';
  text: string;
}

interface UnitJumpTarget {
  label: string;
  page: number;
}

const READER_PREFS_KEY = 'resence_pdf_reader_v1';

function loadReaderPrefs(): ReaderPrefs {
  if (typeof window === 'undefined') {
    return { fontSize: 16, nightMode: false, docs: {} };
  }
  try {
    const raw = window.localStorage.getItem(READER_PREFS_KEY);
    if (!raw) return { fontSize: 16, nightMode: false, docs: {} };
    const parsed = JSON.parse(raw) as Partial<ReaderPrefs>;
    return {
      fontSize: typeof parsed.fontSize === 'number' ? Math.min(24, Math.max(13, parsed.fontSize)) : 16,
      nightMode: Boolean(parsed.nightMode),
      docs: parsed.docs && typeof parsed.docs === 'object' ? parsed.docs : {},
    };
  } catch {
    return { fontSize: 16, nightMode: false, docs: {} };
  }
}

function saveReaderPrefs(prefs: ReaderPrefs): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(READER_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota issues
  }
}

function extractReadableBlocks(textContent: Awaited<ReturnType<pdfjsLib.PDFPageProxy['getTextContent']>>): ExtractedBlock[] {
  interface LineRow {
    y: number;
    maxH: number;
    text: string;
  }

  const rawItems = textContent.items as Array<{
    str?: string;
    transform?: number[];
    height?: number;
    hasEOL?: boolean;
  }>;

  const rows: LineRow[] = [];
  for (const item of rawItems) {
    const str = (item.str ?? '').replace(/\s+/g, ' ');
    if (!str.trim()) continue;
    const y = Array.isArray(item.transform) ? item.transform[5] : 0;
    const h = item.height || (Array.isArray(item.transform) ? Math.abs(item.transform[3]) : 10);

    const last = rows[rows.length - 1];
    if (last && Math.abs(last.y - y) <= 3.5) {
      last.text = `${last.text}${last.text.endsWith('-') ? '' : ' '}${str.trim()}`;
      last.maxH = Math.max(last.maxH, h);
    } else {
      rows.push({ y, maxH: h, text: str.trim() });
    }
  }

  // Average height helps detect section headings cleanly
  const bodyHeights = rows.map((r) => r.maxH).filter((h) => h > 6);
  const medianH = bodyHeights.length
    ? [...bodyHeights].sort((a, b) => a - b)[Math.floor(bodyHeights.length / 2)]
    : 10.5;

  const blocks: ExtractedBlock[] = [];
  let paraBuf = '';
  let prevY = rows[0]?.y ?? 0;

  const flushPara = () => {
    const cleaned = paraBuf.replace(/\s+/g, ' ').trim();
    if (cleaned) {
      blocks.push({ kind: 'paragraph', text: cleaned });
    }
    paraBuf = '';
  };

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const line = row.text.trim();
    if (!line) continue;

    // Skip single noisy running page-number lines like "02 / 52" or "( 2 )"
    if (/^(\(\s*\d+\s*\)|\d+\s*\/\s*\d+|P\.T\.O\.?|\[P\.T\.O\.?)$/i.test(line)) {
      prevY = row.y;
      continue;
    }

    const gapY = Math.abs(prevY - row.y);
    prevY = row.y;

    const isHeading =
      (row.maxH >= medianH * 1.18 && line.length <= 95) ||
      /^(UNIT\s+[IVX1-4]+|SECTION\s*[–—-]\s*[ABC]|Q\d{1,2}\.|PART\s+[A-Z0-9]+|Chapter\s+\d+|\d+\.\d*\s+[A-Z])/i.test(line);

    const isBullet = /^[•▪▸◦–—-]\s+/.test(line) || /^\([a-d0-9]+\)\s+/i.test(line);

    if (isHeading) {
      flushPara();
      blocks.push({ kind: 'heading', text: line });
    } else if (isBullet) {
      flushPara();
      blocks.push({ kind: 'bullet', text: line });
    } else {
      if (i > 0 && gapY > medianH * 1.85) {
        flushPara();
      }
      paraBuf = paraBuf ? `${paraBuf} ${line}` : line;
    }
  }
  flushPara();
  return blocks;
}

export function PdfCanvasViewer({
  docs,
  allowDownload = false,
  downloadFileName,
  onPageProgress,
}: PdfCanvasViewerProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [numPages, setNumPages] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [pageInput, setPageInput] = useState('1');
  const [zoom, setZoom] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [containerWidth, setContainerWidth] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryTick, setRetryTick] = useState(0);

  const [prefs, setPrefs] = useState<ReaderPrefs>(() => loadReaderPrefs());
  const [readingMode, setReadingMode] = useState(false);
  const [readerBlocks, setReaderBlocks] = useState<ExtractedBlock[]>([]);
  const [readerLoading, setReaderLoading] = useState(false);
  const [unitJumps, setUnitJumps] = useState<UnitJumpTarget[]>([]);
  const [resumedBanner, setResumedBanner] = useState<number | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const areaRef = useRef<HTMLDivElement | null>(null);
  const pdfDocRef = useRef<pdfjsLib.PDFDocumentProxy | null>(null);
  const trackedUrlRef = useRef<string | null>(null);
  const onPageProgressRef = useRef(onPageProgress);

  useEffect(() => {
    onPageProgressRef.current = onPageProgress;
  }, [onPageProgress]);

  const activeDoc = docs[selectedIdx] ?? docs[0];
  const docKey = activeDoc?.url || '';
  const docBookmarks = prefs.docs[docKey]?.bookmarks ?? [];
  const isBookmarked = docBookmarks.includes(pageNum);

  useEffect(() => {
    setSelectedIdx(0);
  }, [docs]);

  useEffect(() => {
    setPageInput(String(pageNum));
  }, [pageNum]);

  const updatePrefs = (updater: (prev: ReaderPrefs) => ReaderPrefs) => {
    setPrefs((prev) => {
      const next = updater(prev);
      saveReaderPrefs(next);
      return next;
    });
  };

  // Track available container width with threshold + debounce so scrollbar/address-bar shifts never trigger render loops
  useEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    let timer: number | null = null;
    const measure = () => {
      const style = window.getComputedStyle(el);
      const padX = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
      const next = Math.max(240, Math.round(el.clientWidth - padX));
      setContainerWidth((prev) => (prev === 0 || Math.abs(next - prev) >= 12 ? next : prev));
    };
    measure();
    const ro = new ResizeObserver(() => {
      if (timer !== null) window.clearTimeout(timer);
      timer = window.setTimeout(measure, 160);
    });
    ro.observe(el);
    return () => {
      if (timer !== null) window.clearTimeout(timer);
      ro.disconnect();
    };
  }, [isFullscreen, readingMode]);

  useEffect(() => {
    if (!isFullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isFullscreen]);

  // Load PDF cleanly with single-request retry (prevents mobile byte-range "Failed to fetch" flakes)
  useEffect(() => {
    if (!activeDoc) return;
    let cancelled = false;
    const abortCtrl = new AbortController();
    let loadingTask: pdfjsLib.PDFDocumentLoadingTask | null = null;
    setLoading(true);
    setError(null);
    setNumPages(0);
    setUnitJumps([]);
    setResumedBanner(null);

    const fetchBytesWithRetry = async (url: string): Promise<Uint8Array> => {
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const resp = await fetch(url, {
            signal: abortCtrl.signal,
            credentials: 'same-origin',
            cache: attempt === 1 ? 'reload' : 'default',
          });
          if (!resp.ok) {
            throw new Error(`HTTP ${resp.status} while loading PDF`);
          }
          const buf = await resp.arrayBuffer();
          return new Uint8Array(buf);
        } catch (err) {
          if (abortCtrl.signal.aborted || attempt === 1) throw err;
          await new Promise((r) => setTimeout(r, 450));
        }
      }
      throw new Error('Could not load document');
    };

    fetchBytesWithRetry(activeDoc.url)
      .then((bytes) => {
        if (cancelled) return;
        loadingTask = pdfjsLib.getDocument({ data: bytes });
        return loadingTask.promise;
      })
      .then(async (pdf) => {
        if (!pdf || cancelled) return;
        pdfDocRef.current = pdf;
        setNumPages(pdf.numPages);

        // Restore last saved page for this PDF if > 1
        const saved = loadReaderPrefs().docs[activeDoc.url];
        const savedPage =
          saved?.lastPage && saved.lastPage > 1 && saved.lastPage <= pdf.numPages
            ? saved.lastPage
            : 1;
        setPageNum(savedPage);
        if (savedPage > 1) {
          setResumedBanner(savedPage);
        }
        setLoading(false);

        if (trackedUrlRef.current !== activeDoc.url) {
          trackedUrlRef.current = activeDoc.url;
          trackEvent('pdf_open', {
            label: activeDoc.title || activeDoc.url,
            path: activeDoc.url,
            countAsClick: false,
          });
        }

        // Extract outline bookmarks if embedded in PDF for quick unit-wise jumping
        try {
          const outline = await pdf.getOutline();
          if (!cancelled && outline && outline.length > 0) {
            const jumps: UnitJumpTarget[] = [];
            for (const item of outline.slice(0, 12)) {
              if (!item.title) continue;
              let dest = item.dest;
              if (typeof dest === 'string') {
                dest = await pdf.getDestination(dest);
              }
              if (Array.isArray(dest) && dest[0]) {
                const idx = await pdf.getPageIndex(dest[0] as Parameters<typeof pdf.getPageIndex>[0]);
                jumps.push({ label: item.title.slice(0, 28), page: idx + 1 });
              }
            }
            if (!cancelled && jumps.length > 0) {
              setUnitJumps(jumps);
            }
          }
        } catch {
          // Outline optional
        }
      })
      .catch((err) => {
        if (cancelled || abortCtrl.signal.aborted) return;
        setError(err instanceof Error ? err.message : 'Could not load document');
        setLoading(false);
      });

    return () => {
      cancelled = true;
      abortCtrl.abort();
      if (loadingTask) void loadingTask.destroy();
    };
  }, [activeDoc, retryTick]);

  // Persist current page for "Continue from last page"
  useEffect(() => {
    if (!docKey || numPages <= 0 || pageNum < 1 || pageNum > numPages) return;
    updatePrefs((prev) => ({
      ...prev,
      docs: {
        ...prev.docs,
        [docKey]: {
          ...prev.docs[docKey],
          lastPage: pageNum,
        },
      },
    }));
  }, [docKey, pageNum, numPages]);

  // Double-buffered Canvas PDF rendering when NOT in Reading Mode (eliminates mid-render flicker)
  useEffect(() => {
    if (readingMode) return;
    const pdf = pdfDocRef.current;
    const canvas = canvasRef.current;
    if (!pdf || !canvas || pageNum < 1 || pageNum > numPages || containerWidth <= 0) return;

    let cancelled = false;
    let renderTask: pdfjsLib.RenderTask | null = null;

    pdf.getPage(pageNum).then((page) => {
      if (cancelled) return;
      const baseViewport = page.getViewport({ scale: 1 });
      const fitScale = Math.min(1.45, containerWidth / baseViewport.width);
      const effectiveScale = fitScale * zoom;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const viewport = page.getViewport({ scale: effectiveScale });
      const targetW = Math.floor(viewport.width * dpr);
      const targetH = Math.floor(viewport.height * dpr);
      const cssW = `${Math.floor(viewport.width)}px`;
      const cssH = `${Math.floor(viewport.height)}px`;

      const offscreen = document.createElement('canvas');
      offscreen.width = targetW;
      offscreen.height = targetH;
      const offCtx = offscreen.getContext('2d');
      if (!offCtx) return;
      offCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      renderTask = page.render({ canvasContext: offCtx, viewport, canvas: offscreen });
      renderTask.promise
        .then(() => {
          if (cancelled) return;
          canvas.width = targetW;
          canvas.height = targetH;
          canvas.style.width = cssW;
          canvas.style.height = cssH;
          const visibleCtx = canvas.getContext('2d');
          if (visibleCtx) {
            visibleCtx.setTransform(1, 0, 0, 1, 0, 0);
            visibleCtx.drawImage(offscreen, 0, 0);
          }
          onPageProgressRef.current?.(pageNum, numPages);
          if (pageNum < numPages) {
            pdf.getPage(pageNum + 1).catch(() => {});
          }
        })
        .catch(() => {
          // Ignore cancelled renders when paging quickly
        });
    });

    return () => {
      cancelled = true;
      if (renderTask) renderTask.cancel();
    };
  }, [numPages, pageNum, zoom, activeDoc, isFullscreen, containerWidth, readingMode]);

  // Text Reflow Reading Mode extraction when readingMode is active
  useEffect(() => {
    if (!readingMode) return;
    const pdf = pdfDocRef.current;
    if (!pdf || pageNum < 1 || pageNum > numPages) return;

    let cancelled = false;
    setReaderLoading(true);

    pdf
      .getPage(pageNum)
      .then((page) => page.getTextContent())
      .then((content) => {
        if (cancelled) return;
        setReaderBlocks(extractReadableBlocks(content));
        setReaderLoading(false);
        onPageProgressRef.current?.(pageNum, numPages);
      })
      .catch(() => {
        if (cancelled) return;
        setReaderBlocks([
          {
            kind: 'paragraph',
            text: 'This page appears to be an image or diagram scan. Switch to PDF View to inspect the visual diagram.',
          },
        ]);
        setReaderLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [readingMode, numPages, pageNum, activeDoc]);

  const jumpToPage = (raw: string) => {
    const n = parseInt(raw, 10);
    if (!Number.isNaN(n) && numPages > 0) {
      setPageNum(Math.min(numPages, Math.max(1, n)));
      setResumedBanner(null);
    } else {
      setPageInput(String(pageNum));
    }
  };

  const toggleBookmark = () => {
    if (!docKey || pageNum < 1) return;
    updatePrefs((prev) => {
      const current = prev.docs[docKey]?.bookmarks ?? [];
      const nextList = current.includes(pageNum)
        ? current.filter((p) => p !== pageNum)
        : [...current, pageNum].sort((a, b) => a - b);
      return {
        ...prev,
        docs: {
          ...prev.docs,
          [docKey]: { ...prev.docs[docKey], bookmarks: nextList },
        },
      };
    });
  };

  if (!activeDoc) return null;

  return (
    <div>
      {docs.length > 1 && (
        <div className="video-list" style={{ marginBottom: '12px' }}>
          {docs.map((doc, idx) => (
            <button
              key={doc.url}
              type="button"
              className={`pill-btn ${idx === selectedIdx ? 'active' : ''}`}
              onClick={() => setSelectedIdx(idx)}
            >
              {doc.title}
            </button>
          ))}
        </div>
      )}

      <div
        className={`viewer-shell ${isFullscreen ? 'fullscreen' : ''}`}
        onContextMenu={(e) => {
          if (!allowDownload) e.preventDefault();
        }}
        onDragStart={(e) => {
          if (!allowDownload) e.preventDefault();
        }}
      >
        <div className="viewer-toolbar">
          <div className="viewer-controls">
            <button
              type="button"
              className="icon-btn"
              disabled={pageNum <= 1}
              onClick={() => {
                setResumedBanner(null);
                setPageNum((p) => Math.max(1, p - 1));
              }}
              aria-label="Previous page"
            >
              <ChevronLeft size={15} />
            </button>

            <form
              className="page-jump-form"
              onSubmit={(e) => {
                e.preventDefault();
                jumpToPage(pageInput);
              }}
            >
              <input
                type="number"
                min={1}
                max={Math.max(1, numPages)}
                className="page-jump-input"
                aria-label="Jump to page number"
                value={pageInput}
                onChange={(e) => setPageInput(e.target.value)}
                onBlur={() => jumpToPage(pageInput)}
              />
              <span className="page-jump-total">/ {numPages || '—'}</span>
            </form>

            <button
              type="button"
              className="icon-btn"
              disabled={pageNum >= numPages}
              onClick={() => {
                setResumedBanner(null);
                setPageNum((p) => Math.min(numPages, p + 1));
              }}
              aria-label="Next page"
            >
              <ChevronRight size={15} />
            </button>

            <button
              type="button"
              className={`icon-btn ${isBookmarked ? 'bookmarked' : ''}`}
              onClick={toggleBookmark}
              title={isBookmarked ? 'Remove bookmark' : 'Bookmark this page'}
              aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark page'}
            >
              <Bookmark size={14} fill={isBookmarked ? 'currentColor' : 'none'} />
            </button>
          </div>

          <div className="viewer-controls">
            <button
              type="button"
              className={`pill-btn reader-mode-toggle ${readingMode ? 'active' : ''}`}
              onClick={() => setReadingMode((r) => !r)}
              title="Toggle mobile-friendly text Reading Mode"
            >
              <BookOpen size={14} /> {readingMode ? 'PDF View' : 'Reading Mode'}
            </button>

            {allowDownload ? (
              <a
                href={activeDoc.url}
                download={downloadFileName || 'CCSU_Study.pdf'}
                className="download-syllabus-btn"
                style={{ padding: '6px 12px', fontSize: '0.78rem', width: 'auto' }}
                onClick={() =>
                  trackEvent('pdf_download', {
                    label: activeDoc.title || downloadFileName || 'PDF',
                    path: activeDoc.url,
                  })
                }
              >
                <Download size={14} /> Download PDF
              </a>
            ) : (
              <span className="view-only-notice">
                <Lock size={13} /> Read-only notes
              </span>
            )}
          </div>

          <div className="viewer-controls">
            {readingMode ? (
              <>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Decrease font size"
                  onClick={() =>
                    updatePrefs((p) => ({ ...p, fontSize: Math.max(13, p.fontSize - 1) }))
                  }
                >
                  A-
                </button>
                <span style={{ fontSize: '0.76rem', minWidth: '34px', textAlign: 'center', fontFamily: 'var(--font-mono)' }}>
                  {prefs.fontSize}px
                </span>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Increase font size"
                  onClick={() =>
                    updatePrefs((p) => ({ ...p, fontSize: Math.min(24, p.fontSize + 1) }))
                  }
                >
                  A+
                </button>
                <button
                  type="button"
                  className={`icon-btn ${prefs.nightMode ? 'bookmarked' : ''}`}
                  aria-label="Toggle Night Reading Mode"
                  title="Night Reading Mode"
                  onClick={() => updatePrefs((p) => ({ ...p, nightMode: !p.nightMode }))}
                >
                  {prefs.nightMode ? <Sun size={14} /> : <Moon size={14} />}
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setZoom((s) => Math.max(0.75, +(s - 0.2).toFixed(2)))}
                  aria-label="Zoom out"
                >
                  <ZoomOut size={15} />
                </button>
                <span style={{ fontSize: '0.78rem', minWidth: '42px', textAlign: 'center' }}>
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setZoom((s) => Math.min(2.4, +(s + 0.2).toFixed(2)))}
                  aria-label="Zoom in"
                >
                  <ZoomIn size={15} />
                </button>
              </>
            )}
            <button
              type="button"
              className="icon-btn"
              onClick={() => setIsFullscreen((f) => !f)}
              aria-label={isFullscreen ? 'Exit full screen' : 'Full screen'}
              title={isFullscreen ? 'Exit Full Screen (Esc)' : 'Full Screen View'}
            >
              {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            </button>
          </div>
        </div>

        {(resumedBanner || docBookmarks.length > 0 || unitJumps.length > 0) && (
          <div className="viewer-subbar">
            {resumedBanner && (
              <span className="viewer-resume-chip">
                Continued from page {resumedBanner}
                <button
                  type="button"
                  className="text-link-btn"
                  style={{ fontSize: '0.74rem', marginLeft: '6px' }}
                  onClick={() => {
                    setResumedBanner(null);
                    setPageNum(1);
                  }}
                >
                  Start p.1
                </button>
              </span>
            )}
            {docBookmarks.map((bp) => (
              <button
                key={`bm-${bp}`}
                type="button"
                className={`pill-btn ${pageNum === bp ? 'active' : ''}`}
                style={{ fontSize: '0.74rem', padding: '3px 9px' }}
                onClick={() => {
                  setResumedBanner(null);
                  setPageNum(bp);
                }}
              >
                <Bookmark size={11} fill="currentColor" /> p.{bp}
              </button>
            ))}
            {unitJumps.map((u) => (
              <button
                key={`u-${u.label}-${u.page}`}
                type="button"
                className={`pill-btn ${pageNum === u.page ? 'active' : ''}`}
                style={{ fontSize: '0.74rem', padding: '3px 9px' }}
                onClick={() => {
                  setResumedBanner(null);
                  setPageNum(u.page);
                }}
              >
                {u.label} (p.{u.page})
              </button>
            ))}
          </div>
        )}

        <div className={`viewer-canvas-area ${readingMode ? 'is-reading-mode' : ''}`} ref={areaRef}>
          {loading && (
            <p style={{ color: 'var(--ink-muted)', fontSize: '0.88rem' }}>Loading document…</p>
          )}
          {error && (
            <div style={{ display: 'grid', gap: '10px', justifyItems: 'center', padding: '16px 8px' }}>
              <p style={{ margin: 0, color: 'var(--danger, #991b1b)', fontSize: '0.88rem' }}>
                Unable to render: {error}
              </p>
              <button
                type="button"
                className="pill-btn"
                onClick={() => setRetryTick((t) => t + 1)}
              >
                <RefreshCw size={14} /> Retry Loading PDF
              </button>
            </div>
          )}

          {!loading && !error && !readingMode && <canvas ref={canvasRef} />}

          {!loading && !error && readingMode && (
            <article
              className={`reader-article ${prefs.nightMode ? 'night' : 'day'}`}
              style={{ fontSize: `${prefs.fontSize}px` }}
            >
              <div className="reader-meta-strip">
                <span>{activeDoc.title}</span>
                <span>
                  Page {pageNum} of {numPages}
                </span>
              </div>

              {readerLoading ? (
                <p style={{ opacity: 0.7 }}>Formatting page text for mobile reading…</p>
              ) : readerBlocks.length === 0 ? (
                <p style={{ opacity: 0.75 }}>
                  No selectable text on this page (diagram or cover layout). Switch to{' '}
                  <strong>PDF View</strong> to view the visual page.
                </p>
              ) : (
                <div className="reader-blocks">
                  {readerBlocks.map((b, idx) =>
                    b.kind === 'heading' ? (
                      <h4 key={idx} className="reader-heading">
                        {b.text}
                      </h4>
                    ) : b.kind === 'bullet' ? (
                      <p key={idx} className="reader-bullet">
                        {b.text}
                      </p>
                    ) : (
                      <p key={idx} className="reader-para">
                        {b.text}
                      </p>
                    )
                  )}
                </div>
              )}

              <div className="reader-bottom-nav">
                <button
                  type="button"
                  className="pill-btn"
                  disabled={pageNum <= 1}
                  onClick={() => setPageNum((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft size={14} /> Previous Page
                </button>
                <button
                  type="button"
                  className="pill-btn"
                  onClick={() => setReadingMode(false)}
                >
                  View Original PDF Page
                </button>
                <button
                  type="button"
                  className="pill-btn"
                  disabled={pageNum >= numPages}
                  onClick={() => setPageNum((p) => Math.min(numPages, p + 1))}
                >
                  Next Page <ChevronRight size={14} />
                </button>
              </div>
            </article>
          )}
        </div>
      </div>
    </div>
  );
}
