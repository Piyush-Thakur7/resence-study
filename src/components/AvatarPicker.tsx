import { useMemo, useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import {
  getAvatarById,
  STUDENT_AVATARS,
  type AvatarStyle,
} from '../data/avatars';
import { StudentAvatar } from './StudentAvatar';

interface AvatarPickerProps {
  value: string;
  displayName?: string;
  onChange: (avatarId: string) => void;
}

export function AvatarPicker({
  value,
  displayName = 'Student',
  onChange,
}: AvatarPickerProps) {
  const [filter, setFilter] = useState<'all' | AvatarStyle>('all');
  const selected = getAvatarById(value);

  const visibleAvatars = useMemo(
    () =>
      filter === 'all'
        ? STUDENT_AVATARS
        : STUDENT_AVATARS.filter((a) => a.style === filter),
    [filter]
  );

  return (
    <div className="avatar-picker">
      <div className="avatar-preview-row">
        <StudentAvatar avatarId={value} name={displayName} size={64} className="avatar-preview-ring" />
        <div className="avatar-preview-meta">
          <div className="avatar-preview-name">
            {selected ? `${selected.label} · ${selected.style === 'illustrated' ? 'Illustrated' : 'Sticker'}` : 'Default Profile Icon'}
          </div>
          <p className="avatar-preview-sub">
            Pick an illustrated character avatar for your profile. You can change it anytime.
          </p>
        </div>
        {value && (
          <button
            type="button"
            className="icon-btn"
            onClick={() => onChange('')}
            title="Reset to default icon"
            aria-label="Reset avatar to default icon"
          >
            <RotateCcw size={14} />
          </button>
        )}
      </div>

      <div className="avatar-filter-row" role="tablist" aria-label="Avatar style filter">
        {[
          { key: 'all' as const, label: `All (${STUDENT_AVATARS.length})` },
          { key: 'illustrated' as const, label: 'Illustrated (8)' },
          { key: 'sticker' as const, label: 'Sticker (8)' },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={filter === tab.key}
            className={`pill-btn ${filter === tab.key ? 'active' : ''}`}
            style={{ padding: '5px 11px', fontSize: '0.76rem' }}
            onClick={() => setFilter(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="avatar-grid" role="radiogroup" aria-label="Choose your student avatar">
        {visibleAvatars.map((av) => {
          const isSelected = value === av.id;
          return (
            <button
              key={av.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={`Select ${av.label} avatar`}
              className={`avatar-tile ${isSelected ? 'selected' : ''}`}
              onClick={() => onChange(av.id)}
            >
              <span
                className="avatar-tile-circle"
                style={{ backgroundColor: av.accentBg }}
              >
                <img
                  src={av.src}
                  alt={av.label}
                  width={68}
                  height={68}
                  loading="lazy"
                  decoding="async"
                />
                {isSelected && (
                  <span className="avatar-tile-check" aria-hidden="true">
                    <Check size={12} strokeWidth={3} />
                  </span>
                )}
              </span>
              <span className="avatar-tile-label">{av.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
