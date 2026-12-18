import { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Lock,
  Maximize2,
  Minimize2,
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

export function PdfCanvasViewer({
  docs,
  allowDownload = false,
  downloadFileName,
  onPageProgress,
}: PdfCanvasViewerProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [numPages, setNumPages] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [containerWidth, setContainerWidth] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const areaRef = useRef<HTMLDivElement | null>(null);
  const pdfDocRef = useRef<pdfjsLib.PDFDocumentProxy | null>(null);
  const trackedUrlRef = useRef<string | null>(null);

  const activeDoc = docs[selectedIdx] ?? docs[0];

  useEffect(() => {
    setSelectedIdx(0);
  }, [docs]);

  // Track available container width so 100% zoom always fits cleanly without squishing
  useEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    const updateWidth = () => {
      const style = window.getComputedStyle(el);
      const padX = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
      setContainerWidth(Math.max(240, el.clientWidth - padX));
    };
    updateWidth();
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isFullscreen]);

  useEffect(() => {
    if (!isFullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isFullscreen]);

  useEffect(() => {
    if (!activeDoc) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    setPageNum(1);
    setNumPages(0);

    const loadingTask = pdfjsLib.getDocument({
      url: activeDoc.url,
      disableRange: false,
      disableStream: false,
    });
    loadingTask.promise
      .then((pdf) => {
        if (cancelled) return;
        pdfDocRef.current = pdf;
        setNumPages(pdf.numPages);
        setLoading(false);
        if (trackedUrlRef.current !== activeDoc.url) {
          trackedUrlRef.current = activeDoc.url;
          trackEvent('pdf_open', {
            label: activeDoc.title || activeDoc.url,
            path: activeDoc.url,
            countAsClick: false,
          });
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Could not load document');
        setLoading(false);
      });

    return () => {
      cancelled = true;
      loadingTask.destroy();
    };
  }, [activeDoc]);

  useEffect(() => {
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

      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const viewport = page.getViewport({ scale: effectiveScale });
      canvas.width = Math.floor(viewport.width * dpr);
      canvas.height = Math.floor(viewport.height * dpr);
      canvas.style.width = `${Math.floor(viewport.width)}px`;
      canvas.style.height = `${Math.floor(viewport.height)}px`;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      renderTask = page.render({ canvasContext: ctx, viewport, canvas });
      renderTask.promise
        .then(() => {
          if (cancelled) return;
          if (onPageProgress) {
            onPageProgress(pageNum, numPages);
          }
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
  }, [numPages, pageNum, zoom, activeDoc, isFullscreen, containerWidth, onPageProgress]);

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
              onClick={() => setPageNum((p) => Math.max(1, p - 1))}
              aria-label="Previous page"
            >
              <ChevronLeft size={15} />
            </button>
            <span style={{ fontSize: '0.8rem', padding: '0 6px', fontFamily: 'var(--font-mono)' }}>
              {numPages > 0 ? `${pageNum} / ${numPages}` : '—'}
            </span>
            <button
              type="button"
              className="icon-btn"
              disabled={pageNum >= numPages}
              onClick={() => setPageNum((p) => Math.min(numPages, p + 1))}
              aria-label="Next page"
            >
              <ChevronRight size={15} />
            </button>
          </div>

          {!allowDownload ? (
            <span className="view-only-notice">
              <Lock size={13} /> Read-only inside portal
            </span>
          ) : (
            <a
              href={activeDoc.url}
              download={downloadFileName || 'CCSU_Syllabus.pdf'}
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
          )}

          <div className="viewer-controls">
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

        <div className="viewer-canvas-area" ref={areaRef}>
          {loading && <p style={{ color: 'var(--ink-muted)', fontSize: '0.88rem' }}>Loading document…</p>}
          {error && <p style={{ color: 'var(--danger, #991b1b)', fontSize: '0.88rem' }}>Unable to render: {error}</p>}
          {!loading && !error && <canvas ref={canvasRef} />}
        </div>
      </div>
    </div>
  );
}
