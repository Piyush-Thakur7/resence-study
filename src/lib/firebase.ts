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
import {
  doc,
  getDoc,
  getFirestore,
  setDoc,
  type Firestore,
} from 'firebase/firestore';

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
  db = getFirestore(app);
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
  if (!db) return null;
  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) return null;
  return snap.data() as UserProfile;
}

export async function saveUserProfile(profile: UserProfile): Promise<void> {
  if (!db) throw new Error('Firestore is not configured yet.');
  const cleanName = profile.displayName.trim().slice(0, 80) || 'Student';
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
    createdAt: profile.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  await setDoc(doc(db, 'users', profile.uid), payload);
}
