import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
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
  photoURL: string;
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
  const payload: UserProfile = {
    uid: profile.uid,
    displayName: cleanName,
    email: profile.email.slice(0, 120),
    photoURL: profile.photoURL.slice(0, 300),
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
