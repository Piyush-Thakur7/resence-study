import { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import { ChevronLeft, ChevronRight, Lock, ZoomIn, ZoomOut } from 'lucide-react';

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
}

export function PdfCanvasViewer({ docs }: PdfCanvasViewerProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [numPages, setNumPages] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [scale, setScale] = useState(1.25);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pdfDocRef = useRef<pdfjsLib.PDFDocumentProxy | null>(null);

  const activeDoc = docs[selectedIdx] ?? docs[0];

  useEffect(() => {
    setSelectedIdx(0);
  }, [docs]);

  useEffect(() => {
    if (!activeDoc) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    setPageNum(1);
    setNumPages(0);

    const loadingTask = pdfjsLib.getDocument({ url: activeDoc.url });
    loadingTask.promise
      .then((pdf) => {
        if (cancelled) return;
        pdfDocRef.current = pdf;
        setNumPages(pdf.numPages);
        setLoading(false);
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
    if (!pdf || !canvas || pageNum < 1 || pageNum > numPages) return;

    let cancelled = false;
    let renderTask: pdfjsLib.RenderTask | null = null;

    pdf.getPage(pageNum).then((page) => {
      if (cancelled) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const viewport = page.getViewport({ scale });
      canvas.width = Math.floor(viewport.width * dpr);
      canvas.height = Math.floor(viewport.height * dpr);
      canvas.style.width = `${Math.floor(viewport.width)}px`;
      canvas.style.height = `${Math.floor(viewport.height)}px`;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      renderTask = page.render({ canvasContext: ctx, viewport, canvas });
      renderTask.promise.catch(() => {
        // Ignore cancelled renders when paging quickly
      });
    });

    return () => {
      cancelled = true;
      if (renderTask) renderTask.cancel();
    };
  }, [numPages, pageNum, scale, activeDoc]);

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
        className="viewer-shell"
        onContextMenu={(e) => e.preventDefault()}
        onDragStart={(e) => e.preventDefault()}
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

          <span className="view-only-notice">
            <Lock size={13} /> Read-only inside portal
          </span>

          <div className="viewer-controls">
            <button
              type="button"
              className="icon-btn"
              onClick={() => setScale((s) => Math.max(0.75, +(s - 0.15).toFixed(2)))}
              aria-label="Zoom out"
            >
              <ZoomOut size={15} />
            </button>
            <span style={{ fontSize: '0.78rem', minWidth: '42px', textAlign: 'center' }}>
              {Math.round(scale * 100)}%
            </span>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setScale((s) => Math.min(2.2, +(s + 0.15).toFixed(2)))}
              aria-label="Zoom in"
            >
              <ZoomIn size={15} />
            </button>
          </div>
        </div>

        <div className="viewer-canvas-area">
          {loading && <p style={{ color: 'var(--ink-muted)', fontSize: '0.88rem' }}>Loading document…</p>}
          {error && <p style={{ color: '#991b1b', fontSize: '0.88rem' }}>Unable to render: {error}</p>}
          {!loading && !error && <canvas ref={canvasRef} />}
        </div>
      </div>
    </div>
  );
}
