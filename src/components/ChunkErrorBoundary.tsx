import { Component, type ComponentType, type ErrorInfo, type ReactNode, lazy } from 'react';
import { RefreshCw, AlertTriangle } from 'lucide-react';
import { captureError } from '../lib/errorTracker';

const RETRY_STORAGE_KEY = 'resence_chunk_reload_at';

function isChunkLoadError(err: unknown): boolean {
  if (!err) return false;
  const msg = err instanceof Error ? `${err.name} ${err.message}` : String(err);
  return (
    /Failed to fetch dynamically imported module/i.test(msg) ||
    /Importing a module script failed/i.test(msg) ||
    /Loading chunk [\w-]+ failed/i.test(msg) ||
    /ChunkLoadError/i.test(msg) ||
    /Unable to preload CSS/i.test(msg)
  );
}

/**
 * Attempts a single controlled page reload when a stale bundle chunk fails to load
 * after a new deployment, preventing blank screens without entering a reload loop.
 */
export function tryControlledChunkReload(): boolean {
  if (typeof window === 'undefined') return false;
  // Never auto-reload when offline: reloading offline cannot fetch uncached chunks
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;
  try {
    const last = Number(window.sessionStorage.getItem(RETRY_STORAGE_KEY) || '0');
    const now = Date.now();
    // Only auto-reload once every 20 seconds
    if (now - last > 20000) {
      window.sessionStorage.setItem(RETRY_STORAGE_KEY, String(now));
      window.location.reload();
      return true;
    }
  } catch {
    // Storage unavailable; fall back to manual recovery UI
  }
  return false;
}

/**
 * Wraps React.lazy imports with retry + controlled reload on stale deploy chunks.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function lazyWithRetry<T extends ComponentType<any>>(
  factory: () => Promise<{ default: T }>
) {
  return lazy(async () => {
    try {
      return await factory();
    } catch (firstErr) {
      if (isChunkLoadError(firstErr)) {
        // Brief second attempt in case of transient mobile blip
        try {
          await new Promise((r) => setTimeout(r, 350));
          return await factory();
        } catch (secondErr) {
          if (tryControlledChunkReload()) {
            // Keep Promise pending briefly while browser reloads cleanly
            return await new Promise<{ default: T }>(() => {});
          }
          throw secondErr;
        }
      }
      throw firstErr;
    }
  });
}

interface ChunkErrorBoundaryProps {
  children: ReactNode;
  resetKey?: string;
  onGoHome?: () => void;
}

interface ChunkErrorBoundaryState {
  error: Error | null;
}

export class ChunkErrorBoundary extends Component<
  ChunkErrorBoundaryProps,
  ChunkErrorBoundaryState
> {
  state: ChunkErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ChunkErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    captureError(error, 'boundary', {
      componentStack: (info.componentStack || '').slice(0, 240),
    });
    if (isChunkLoadError(error)) {
      tryControlledChunkReload();
    }
  }

  componentDidUpdate(prevProps: ChunkErrorBoundaryProps) {
    if (this.state.error && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ error: null });
    }
  }

  render() {
    if (!this.state.error) return this.props.children;

    const isChunk = isChunkLoadError(this.state.error);

    return (
      <div className="panel-card app-fade" role="alert" style={{ maxWidth: '560px', margin: '24px auto', textAlign: 'center', padding: '28px 22px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '44px', height: '44px', borderRadius: '12px', background: 'var(--warm-tag)', color: 'var(--warm-tag-ink)', marginBottom: '12px' }}>
          <AlertTriangle size={22} />
        </div>
        <h3 style={{ margin: '0 0 8px', fontSize: '1.1rem' }}>
          {isChunk ? 'New Portal Update Available' : 'Unable to Load This Section'}
        </h3>
        <p style={{ margin: '0 0 18px', fontSize: '0.88rem', color: 'var(--ink-muted)', lineHeight: 1.55 }}>
          {isChunk
            ? 'Resence Study was recently updated, so an older page module could not be fetched. Reload once to load the latest version cleanly.'
            : 'A temporary network or rendering issue interrupted this section. You can retry loading or return to Subjects.'}
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="download-syllabus-btn"
            style={{ width: 'auto' }}
            onClick={() => window.location.reload()}
          >
            <RefreshCw size={15} /> Reload Page
          </button>
          {this.props.onGoHome && (
            <button
              type="button"
              className="pill-btn"
              onClick={() => {
                this.setState({ error: null });
                this.props.onGoHome?.();
              }}
            >
              Back to Subjects
            </button>
          )}
        </div>
      </div>
    );
  }
}
