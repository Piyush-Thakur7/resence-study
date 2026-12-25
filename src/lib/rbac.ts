import type { User } from 'firebase/auth';

export type AppRole = 'guest' | 'student' | 'admin';

export type Permission =
  | 'study:read'
  | 'progress:local'
  | 'profile:sync'
  | 'security:2fa'
  | 'admin:analytics'
  | 'admin:blocklist'
  | 'admin:flags';

const ADMIN_EMAILS = new Set([
  'piyushsinghskd121@gmail.com',
  'th.piyushsingh2007@gmail.com',
]);

const ROLE_PERMISSIONS: Record<AppRole, ReadonlySet<Permission>> = {
  guest: new Set<Permission>(['study:read', 'progress:local']),
  student: new Set<Permission>([
    'study:read',
    'progress:local',
    'profile:sync',
    'security:2fa',
  ]),
  admin: new Set<Permission>([
    'study:read',
    'progress:local',
    'profile:sync',
    'security:2fa',
    'admin:analytics',
    'admin:blocklist',
    'admin:flags',
  ]),
};

export function resolveUserRole(user: Pick<User, 'email' | 'emailVerified'> | null): AppRole {
  if (!user) return 'guest';
  const email = (user.email || '').trim().toLowerCase();
  if (email && user.emailVerified && ADMIN_EMAILS.has(email)) {
    return 'admin';
  }
  return 'student';
}

export function hasPermission(role: AppRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].has(permission);
}

export function getRoleLabel(role: AppRole): string {
  switch (role) {
    case 'admin':
      return 'Admin';
    case 'student':
      return 'Student';
    default:
      return 'Guest';
  }
}
