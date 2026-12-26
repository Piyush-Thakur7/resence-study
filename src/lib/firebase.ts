import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
  deleteUser,
  getAuth,
  GithubAuthProvider,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string | undefined,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined,
  appId: import.meta.env.VITE_FIREBASE_APP_ID as string | undefined,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId
);

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

if (isFirebaseConfigured) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
}

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

const githubProvider = new GithubAuthProvider();
githubProvider.addScope('read:user');

export type DegreeKey = 'bca' | 'bba';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  emailLower?: string;
  photoURL: string;
  avatarId?: string;
  degree: DegreeKey;
  semester: number;
  specialization: string;
  honoursTrack: string;
  electiveChoices: Record<string, string>;
  createdAt: string;
  updatedAt: string;
  lastSeenAt?: string;
  loginCount?: number;
}

export async function getFirestoreDb(): Promise<Firestore | null> {
  if (!app) return null;
  if (!db) {
    const { getFirestore } = await import('firebase/firestore');
    db = getFirestore(app);
  }
  return db;
}

export async function signInWithGoogle() {
  if (!auth) throw new Error('Firebase is not configured yet.');
  return signInWithPopup(auth, googleProvider);
}

export async function signInWithGithub() {
  if (!auth) throw new Error('Firebase is not configured yet.');
  return signInWithPopup(auth, githubProvider);
}

export async function signOutUser() {
  if (!auth) return;
  await signOut(auth);
}

export function getCurrentAuthUser(): User | null {
  return auth?.currentUser ?? null;
}

export async function checkAccountAccessStatus(
  user: User
): Promise<{ ok: true } | { ok: false; reason: 'blocked' | 'duplicate'; message: string }> {
  const emailLower = (user.email || '').trim().toLowerCase();
  if (!emailLower) return { ok: true };
  const firestore = await getFirestoreDb();
  if (!firestore) return { ok: true };

  try {
    const { doc, getDoc } = await import('firebase/firestore');

    // 1. Check founder blocklist first
    const blockedSnap = await getDoc(doc(firestore, 'blocked_emails', emailLower));
    if (blockedSnap.exists()) {
      const reason = String((blockedSnap.data() as { reason?: string }).reason || '').trim();
      return {
        ok: false,
        reason: 'blocked',
        message: reason
          ? `This email is restricted from accessing Resence Study (${reason}).`
          : 'This email address has been restricted from signing in to Resence Study.',
      };
    }

    // 2. Enforce 1 email = 1 primary UID (prevents duplicate Google + GitHub accounts)
    const idxSnap = await getDoc(doc(firestore, 'email_index', emailLower));
    if (idxSnap.exists()) {
      const idxData = idxSnap.data() as { primaryUid?: string; provider?: string };
      if (idxData.primaryUid && idxData.primaryUid !== user.uid) {
        const prov = idxData.provider ? `via ${idxData.provider}` : 'with your original login method';
        return {
          ok: false,
          reason: 'duplicate',
          message: `An account for ${emailLower} already exists ${prov}. Please sign in with that same provider to keep your profile unified.`,
        };
      }
    }
  } catch {
    // Non-blocking fallback on transient network hiccup
  }
  return { ok: true };
}

export async function deleteCurrentUserAccount(): Promise<void> {
  // Cancel any pending cloud progress sync timer before deleting remote/local records
  const [{ stopProgressCloudSync }, { clearAllOfflinePdfs }] = await Promise.all([
    import('./progressSync'),
    import('./offlineCache'),
  ]);
  stopProgressCloudSync();

  const currentUser = auth?.currentUser ?? null;
  const firestore = await getFirestoreDb();
  if (currentUser && firestore) {
    const { deleteDoc, doc, getDoc } = await import('firebase/firestore');
    const emailLower = (currentUser.email || '').trim().toLowerCase();
    try {
      await deleteDoc(doc(firestore, 'users', currentUser.uid, 'sync', 'progress'));
    } catch {
      // Ignore if sync doc absent
    }
    try {
      await deleteDoc(doc(firestore, 'users', currentUser.uid));
    } catch {
      // Ignore if doc already absent
    }
    if (emailLower) {
      try {
        const idxRef = doc(firestore, 'email_index', emailLower);
        const idxSnap = await getDoc(idxRef);
        if (idxSnap.exists() && (idxSnap.data() as { primaryUid?: string }).primaryUid === currentUser.uid) {
          await deleteDoc(idxRef);
        }
      } catch {
        // Ignore if index absent or belongs to another UID
      }
    }
  }

  await clearAllOfflinePdfs();

  if (typeof window !== 'undefined') {
    for (const k of [
      'resence_has_session',
      'resence_study_progress_v1',
      'resence_recent_subjects_v1',
      'resence_pdf_reader_v1',
      'resence_exam_rescue_done_v1',
      'resence_recent_searches_v1',
      'resence_bookmarked_subjects_v1',
      'resence_bookmarks_updated_at_v1',
      'resence_subject_telemetry_v2',
      'resence_flashcards_v1',
      'resence_mocks_v1',
      'resence_offline_pdfs_v1',
      'resence_error_log_v1',
      'resence_student_avatar_v1',
    ]) {
      try {
        window.localStorage.removeItem(k);
      } catch {
        // Ignore
      }
    }
  }

  if (currentUser) {
    try {
      await deleteUser(currentUser);
    } catch {
      if (auth) await signOut(auth);
    }
  }
}

export function subscribeToAuth(cb: (user: User | null) => void) {
  if (!auth) {
    cb(null);
    return () => {};
  }
  return onAuthStateChanged(auth, cb);
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const firestore = await getFirestoreDb();
  if (!firestore) return null;
  const { doc, getDoc } = await import('firebase/firestore');
  const snap = await getDoc(doc(firestore, 'users', uid));
  if (!snap.exists()) return null;
  return snap.data() as UserProfile;
}

export async function saveUserProfile(profile: UserProfile): Promise<void> {
  const firestore = await getFirestoreDb();
  if (!firestore) throw new Error('Firestore is not configured yet.');
  const { doc, setDoc } = await import('firebase/firestore');
  const cleanName = profile.displayName.trim().slice(0, 80) || 'Student';
  const now = new Date().toISOString();
  const cleanEmail = profile.email.trim().slice(0, 120);
  const emailLower = cleanEmail.toLowerCase();
  const cleanAvatarId = (profile.avatarId || '').trim().slice(0, 40);
  const payload: UserProfile = {
    uid: profile.uid,
    displayName: cleanName,
    email: cleanEmail,
    ...(emailLower ? { emailLower } : {}),
    photoURL: profile.photoURL.slice(0, 300),
    ...(cleanAvatarId ? { avatarId: cleanAvatarId } : {}),
    degree: profile.degree === 'bba' ? 'bba' : 'bca',
    semester: Math.min(8, Math.max(1, Math.floor(profile.semester))),
    specialization: profile.specialization.slice(0, 60),
    honoursTrack: profile.honoursTrack.slice(0, 30),
    electiveChoices: profile.electiveChoices ?? {},
    createdAt: profile.createdAt || now,
    updatedAt: now,
    lastSeenAt: now,
    loginCount: Math.max(1, profile.loginCount ?? 1),
  };
  await setDoc(doc(firestore, 'users', profile.uid), payload);

  if (emailLower) {
    try {
      const { getDoc } = await import('firebase/firestore');
      const idxRef = doc(firestore, 'email_index', emailLower);
      const idxSnap = await getDoc(idxRef);
      if (!idxSnap.exists()) {
        const provId = auth?.currentUser?.providerData?.[0]?.providerId || 'oauth';
        const provider = provId.includes('google') ? 'Google' : provId.includes('github') ? 'GitHub' : provId;
        await setDoc(idxRef, {
          email: emailLower,
          primaryUid: profile.uid,
          provider,
          createdAt: now,
        });
      }
    } catch {
      // Index write best-effort; blocked/duplicate checks also guard writes
    }
  }
}

export async function touchUserLogin(user: User): Promise<void> {
  const firestore = await getFirestoreDb();
  if (!firestore) return;
  try {
    const { doc, getDoc, setDoc } = await import('firebase/firestore');
    const ref = doc(firestore, 'users', user.uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) return;
    const prev = snap.data() as Partial<UserProfile>;
    const nextCount =
      typeof prev.loginCount === 'number' && Number.isFinite(prev.loginCount)
        ? Math.min(1000000, prev.loginCount + 1)
        : 1;
    await setDoc(
      ref,
      {
        lastSeenAt: new Date().toISOString(),
        loginCount: nextCount,
      },
      { merge: true }
    );
  } catch {
    // Non-blocking login telemetry
  }
}
