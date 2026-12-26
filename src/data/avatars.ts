export type AvatarStyle = 'illustrated' | 'sticker';

export interface StudentAvatarOption {
  id: string;
  label: string;
  style: AvatarStyle;
  src: string;
  accentBg: string;
}

export const AVATAR_STORAGE_KEY = 'resence_student_avatar_v1';

export const STUDENT_AVATARS: StudentAvatarOption[] = [
  // Illustrated Portrait Collection (Reference A inspired — original artwork)
  { id: 'av-01', label: 'Aanya', style: 'illustrated', src: '/avatars/av-01.webp', accentBg: '#A6E1C5' },
  { id: 'av-02', label: 'Kabir', style: 'illustrated', src: '/avatars/av-02.webp', accentBg: '#FBC7A8' },
  { id: 'av-03', label: 'Meera', style: 'illustrated', src: '/avatars/av-03.webp', accentBg: '#ABD8F2' },
  { id: 'av-04', label: 'Rohan', style: 'illustrated', src: '/avatars/av-04.webp', accentBg: '#D8BFE8' },
  { id: 'av-05', label: 'Zara', style: 'illustrated', src: '/avatars/av-05.webp', accentBg: '#FCE59B' },
  { id: 'av-06', label: 'Dev', style: 'illustrated', src: '/avatars/av-06.webp', accentBg: '#F79D98' },
  { id: 'av-07', label: 'Tara', style: 'illustrated', src: '/avatars/av-07.webp', accentBg: '#B8D8A6' },
  { id: 'av-08', label: 'Arjun', style: 'illustrated', src: '/avatars/av-08.webp', accentBg: '#FCC28B' },

  // Playful Sticker Collection (Reference B inspired — original artwork)
  { id: 'av-09', label: 'Nia', style: 'sticker', src: '/avatars/av-09.webp', accentBg: '#C8A5E0' },
  { id: 'av-10', label: 'Leo', style: 'sticker', src: '/avatars/av-10.webp', accentBg: '#8CD3DD' },
  { id: 'av-11', label: 'Sana', style: 'sticker', src: '/avatars/av-11.webp', accentBg: '#FDDB6D' },
  { id: 'av-12', label: 'Yuki', style: 'sticker', src: '/avatars/av-12.webp', accentBg: '#F48DA6' },
  { id: 'av-13', label: 'Maya', style: 'sticker', src: '/avatars/av-13.webp', accentBg: '#AAB5E8' },
  { id: 'av-14', label: 'Sam', style: 'sticker', src: '/avatars/av-14.webp', accentBg: '#A6D67E' },
  { id: 'av-15', label: 'Riya', style: 'sticker', src: '/avatars/av-15.webp', accentBg: '#FB9B4D' },
  { id: 'av-16', label: 'Neel', style: 'sticker', src: '/avatars/av-16.webp', accentBg: '#B5D9EE' },
];

export function getAvatarById(avatarId?: string | null): StudentAvatarOption | null {
  if (!avatarId) return null;
  return STUDENT_AVATARS.find((a) => a.id === avatarId) ?? null;
}

export function getLocalAvatarId(): string {
  if (typeof window === 'undefined') return '';
  try {
    const raw = window.localStorage.getItem(AVATAR_STORAGE_KEY) || '';
    return getAvatarById(raw) ? raw : '';
  } catch {
    return '';
  }
}

export function saveLocalAvatarId(avatarId: string): void {
  if (typeof window === 'undefined') return;
  try {
    if (avatarId && getAvatarById(avatarId)) {
      window.localStorage.setItem(AVATAR_STORAGE_KEY, avatarId);
    } else {
      window.localStorage.removeItem(AVATAR_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota / private mode
  }
}
