import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AlertCircle, CheckCircle2, Info, RotateCcw, X } from 'lucide-react';

export type ToastTone = 'success' | 'error' | 'info' | 'warning';

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastOptions {
  title: string;
  description?: string;
  tone?: ToastTone;
  durationMs?: number;
  action?: ToastAction;
}

interface ToastRecord extends ToastOptions {
  id: string;
  tone: ToastTone;
}

interface ToastContextValue {
  showToast: (opts: ToastOptions) => string;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue>({
  showToast: () => '',
  dismissToast: () => {},
});

let toastSeq = 0;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastRecord[]>([]);
  const timersRef = useRef<Map<string, number>>(new Map());

  const dismissToast = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (opts: ToastOptions) => {
      toastSeq += 1;
      const id = `toast_${toastSeq}_${Date.now().toString(36)}`;
      const tone: ToastTone = opts.tone ?? 'info';
      const durationMs = opts.durationMs ?? (opts.action ? 5500 : 3400);

      setToasts((prev) => {
        if (prev.length >= 3) {
          for (const dropped of prev.slice(0, prev.length - 2)) {
            const t = timersRef.current.get(dropped.id);
            if (t !== undefined) {
              window.clearTimeout(t);
              timersRef.current.delete(dropped.id);
            }
          }
        }
        return [...prev.slice(-2), { ...opts, id, tone }];
      });

      if (durationMs > 0) {
        const timer = window.setTimeout(() => {
          dismissToast(id);
        }, durationMs);
        timersRef.current.set(id, timer);
      }

      return id;
    },
    [dismissToast]
  );

  useEffect(() => {
    const map = timersRef.current;
    return () => {
      map.forEach((timer) => window.clearTimeout(timer));
      map.clear();
    };
  }, []);

  const value = useMemo(() => ({ showToast, dismissToast }), [showToast, dismissToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="rs-toast-stack" role="region" aria-label="Notifications" aria-live="polite">
        {toasts.map((toast) => {
          const Icon =
            toast.tone === 'success'
              ? CheckCircle2
              : toast.tone === 'error' || toast.tone === 'warning'
              ? AlertCircle
              : Info;

          return (
            <div
              key={toast.id}
              className={`rs-toast rs-toast-${toast.tone}`}
              role={toast.tone === 'error' ? 'alert' : 'status'}
            >
              <Icon size={16} className="rs-toast-icon" aria-hidden="true" />
              <div className="rs-toast-body">
                <div className="rs-toast-title">{toast.title}</div>
                {toast.description && (
                  <div className="rs-toast-desc">{toast.description}</div>
                )}
              </div>
              {toast.action && (
                <button
                  type="button"
                  className="rs-toast-action"
                  onClick={() => {
                    toast.action?.onClick();
                    dismissToast(toast.id);
                  }}
                >
                  <RotateCcw size={12} aria-hidden="true" /> {toast.action.label}
                </button>
              )}
              <button
                type="button"
                className="rs-toast-close"
                aria-label="Dismiss notification"
                onClick={() => dismissToast(toast.id)}
              >
                <X size={14} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  return useContext(ToastContext);
}
