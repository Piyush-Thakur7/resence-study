import { User as UserIcon } from 'lucide-react';
import { getAvatarById } from '../data/avatars';

interface StudentAvatarProps {
  avatarId?: string | null;
  name?: string;
  size?: number;
  className?: string;
}

export function StudentAvatar({
  avatarId,
  name = 'Student',
  size = 28,
  className = '',
}: StudentAvatarProps) {
  const avatar = getAvatarById(avatarId);

  if (avatar) {
    return (
      <span
        className={`student-avatar-wrap ${className}`.trim()}
        style={{ width: size, height: size, backgroundColor: avatar.accentBg }}
      >
        <img
          src={avatar.src}
          alt={`${name} avatar (${avatar.label})`}
          width={size}
          height={size}
          loading="lazy"
          decoding="async"
          className="student-avatar-img"
        />
      </span>
    );
  }

  return (
    <span
      className={`student-avatar-fallback ${className}`.trim()}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <UserIcon size={Math.max(13, Math.round(size * 0.52))} />
    </span>
  );
}
