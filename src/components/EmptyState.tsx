import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
  children?: ReactNode;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondary,
  children,
}: EmptyStateProps) {
  return (
    <div className="panel-card rs-empty-state" role="status">
      <div className="rs-empty-icon" aria-hidden="true">
        <Icon size={22} />
      </div>
      <h3 className="rs-empty-title">{title}</h3>
      <p className="rs-empty-desc">{description}</p>
      {children}
      {(actionLabel || secondaryLabel) && (
        <div className="rs-empty-actions">
          {actionLabel && onAction && (
            <button type="button" className="download-syllabus-btn" onClick={onAction}>
              {actionLabel}
            </button>
          )}
          {secondaryLabel && onSecondary && (
            <button type="button" className="pill-btn" onClick={onSecondary}>
              {secondaryLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
