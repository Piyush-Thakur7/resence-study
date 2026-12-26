import fs from 'node:fs';
import path from 'node:path';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { deleteDoc, doc, getDoc, getDocs, collection, setDoc, updateDoc } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';

const PROJECT_ID = 'resence-study-rules-test';
const RULES_PATH = path.resolve(process.cwd(), 'firestore.rules');

let testEnv: RulesTestEnvironment;

beforeAll(async () => {
  const rules = fs.readFileSync(RULES_PATH, 'utf8');
  const rawHost = process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080';
  const [host, portStr] = rawHost.split(':');
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules,
      host: host || '127.0.0.1',
      port: Number(portStr) || 8080,
    },
  });
});

beforeEach(async () => {
  await testEnv.clearFirestore();
});

afterAll(async () => {
  await testEnv.cleanup();
});

const validProfile = (uid: string, email: string) => ({
  uid,
  displayName: 'Test Student',
  email,
  emailLower: email.toLowerCase(),
  photoURL: '',
  degree: 'bca',
  semester: 3,
  specialization: 'group-a',
  honoursTrack: 'honours',
  electiveChoices: {},
  createdAt: '2026-12-25T10:00:00.000Z',
  updatedAt: '2026-12-25T10:00:00.000Z',
  lastSeenAt: '2026-12-25T10:00:00.000Z',
  loginCount: 1,
});

const validSyncDoc = (uid: string) => ({
  uid,
  version: 1,
  updatedAt: '2026-12-25T10:00:00.000Z',
  bookmarksUpdatedAt: 1798189589913,
  bookmarkedSubjectIds: ['bca-3002t'],
  pdfDocs: {
    '/resources/sem3/BCA-3002T_EndSem_Notes.pdf': {
      lastPage: 14,
      bookmarks: [2, 8],
      updatedAt: 1798189589913,
    },
  },
  telemetry: {},
  flashcards: {},
  mocks: {},
  recentSubjects: [],
});

describe('Firestore Security Rules (Firebase Emulator Suite)', () => {
  it('enforces owner-only isolation and schema validation on /users/{userId}', async () => {
    const aliceDb = testEnv.authenticatedContext('alice', {
      email: 'alice@example.com',
      email_verified: true,
    }).firestore();
    const bobDb = testEnv.authenticatedContext('bob', {
      email: 'bob@example.com',
      email_verified: true,
    }).firestore();

    await assertSucceeds(setDoc(doc(aliceDb, 'users', 'alice'), validProfile('alice', 'alice@example.com')));
    await assertSucceeds(getDoc(doc(aliceDb, 'users', 'alice')));

    // Cross-user read & write must be denied
    await assertFails(getDoc(doc(bobDb, 'users', 'alice')));
    await assertFails(setDoc(doc(bobDb, 'users', 'alice'), validProfile('alice', 'alice@example.com')));

    // Invalid semester (out of range) & unknown extra field must be denied
    await assertFails(
      setDoc(doc(aliceDb, 'users', 'alice'), { ...validProfile('alice', 'alice@example.com'), semester: 9 })
    );
    await assertFails(
      setDoc(doc(aliceDb, 'users', 'alice'), { ...validProfile('alice', 'alice@example.com'), role: 'admin' })
    );
  });

  it('allows optional valid avatarId on /users/{userId} and denies oversized or non-string values', async () => {
    const aliceDb = testEnv.authenticatedContext('alice', {
      email: 'alice@example.com',
      email_verified: true,
    }).firestore();

    // Oversized (> 40 chars) or non-string avatarId must be denied on create
    await assertFails(
      setDoc(doc(aliceDb, 'users', 'alice'), {
        ...validProfile('alice', 'alice@example.com'),
        avatarId: 'a'.repeat(41),
      })
    );
    await assertFails(
      setDoc(doc(aliceDb, 'users', 'alice'), {
        ...validProfile('alice', 'alice@example.com'),
        avatarId: { id: 'av-05' },
      })
    );

    // Creating a profile with a valid avatarId succeeds
    await assertSucceeds(
      setDoc(doc(aliceDb, 'users', 'alice'), {
        ...validProfile('alice', 'alice@example.com'),
        avatarId: 'av-05',
      })
    );

    // Updating to another valid avatarId (up to 40 chars) succeeds
    await assertSucceeds(updateDoc(doc(aliceDb, 'users', 'alice'), { avatarId: 'a'.repeat(40) }));

    // Oversized (> 40 chars) and non-string avatarId values must be denied on update
    await assertFails(updateDoc(doc(aliceDb, 'users', 'alice'), { avatarId: 'a'.repeat(41) }));
    await assertFails(updateDoc(doc(aliceDb, 'users', 'alice'), { avatarId: 12345 }));
    await assertFails(updateDoc(doc(aliceDb, 'users', 'alice'), { avatarId: null }));
  });

  it('enforces strict user isolation, blocklist check, and bounds on /users/{userId}/sync/progress', async () => {
    const aliceDb = testEnv.authenticatedContext('alice', {
      email: 'alice@example.com',
      email_verified: true,
    }).firestore();
    const bobDb = testEnv.authenticatedContext('bob', {
      email: 'bob@example.com',
      email_verified: true,
    }).firestore();

    // Owner can create, read, update, delete valid sync/progress doc
    await assertSucceeds(setDoc(doc(aliceDb, 'users', 'alice', 'sync', 'progress'), validSyncDoc('alice')));
    await assertSucceeds(getDoc(doc(aliceDb, 'users', 'alice', 'sync', 'progress')));

    // Another user cannot read or overwrite Alice's progress sync
    await assertFails(getDoc(doc(bobDb, 'users', 'alice', 'sync', 'progress')));
    await assertFails(setDoc(doc(bobDb, 'users', 'alice', 'sync', 'progress'), validSyncDoc('alice')));

    // Arbitrary subcollection doc IDs must be denied
    await assertFails(setDoc(doc(aliceDb, 'users', 'alice', 'sync', 'other'), validSyncDoc('alice')));

    // Extra field & cardinality > 60 bookmarks must be denied
    await assertFails(
      setDoc(doc(aliceDb, 'users', 'alice', 'sync', 'progress'), {
        ...validSyncDoc('alice'),
        injectedField: true,
      })
    );
    await assertFails(
      setDoc(doc(aliceDb, 'users', 'alice', 'sync', 'progress'), {
        ...validSyncDoc('alice'),
        bookmarkedSubjectIds: Array.from({ length: 61 }, (_, i) => `sub-${i}`),
      })
    );

    // Owner can cleanly delete on account deletion
    await assertSucceeds(deleteDoc(doc(aliceDb, 'users', 'alice', 'sync', 'progress')));
  });

  it('enforces immutable uid/createdAt on updates, email_index ownership, and verified admin checks', async () => {
    const aliceDb = testEnv.authenticatedContext('alice', {
      email: 'alice@example.com',
      email_verified: true,
    }).firestore();
    const unverifiedAdminDb = testEnv.authenticatedContext('fake-admin', {
      email: 'piyushsinghskd121@gmail.com',
      email_verified: false,
    }).firestore();

    await assertSucceeds(setDoc(doc(aliceDb, 'users', 'alice'), validProfile('alice', 'alice@example.com')));
    // Valid update keeps createdAt/uid intact
    await assertSucceeds(updateDoc(doc(aliceDb, 'users', 'alice'), { semester: 4 }));
    // Tampering with immutable createdAt or uid must fail
    await assertFails(
      updateDoc(doc(aliceDb, 'users', 'alice'), { createdAt: '2020-01-01T00:00:00.000Z' })
    );
    await assertFails(updateDoc(doc(aliceDb, 'users', 'alice'), { uid: 'bob' }));

    // email_index: owner can create own entry, cannot spoof primaryUid, cannot list all
    await assertSucceeds(
      setDoc(doc(aliceDb, 'email_index', 'alice@example.com'), {
        email: 'alice@example.com',
        primaryUid: 'alice',
        provider: 'Google',
        createdAt: '2026-12-25T10:00:00.000Z',
      })
    );
    await assertFails(getDocs(collection(aliceDb, 'email_index')));

    // Unverified admin token must NOT gain admin privileges on blocked_emails
    await assertFails(
      setDoc(doc(unverifiedAdminDb, 'blocked_emails', 'test@example.com'), {
        email: 'test@example.com',
        blockedAt: '2026-12-25T10:00:00.000Z',
      })
    );
  });

  it('blocks users whose email is in /blocked_emails from writing profiles or sync progress', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'blocked_emails', 'banned@example.com'), {
        email: 'banned@example.com',
        reason: 'Policy violation',
        blockedAt: '2026-12-25T10:00:00.000Z',
      });
    });

    const bannedDb = testEnv.authenticatedContext('banned-uid', {
      email: 'banned@example.com',
      email_verified: true,
    }).firestore();

    await assertFails(setDoc(doc(bannedDb, 'users', 'banned-uid'), validProfile('banned-uid', 'banned@example.com')));
    await assertFails(setDoc(doc(bannedDb, 'users', 'banned-uid', 'sync', 'progress'), validSyncDoc('banned-uid')));
    // User may read their own blocked_emails record to show restriction notice, but never list all
    await assertSucceeds(getDoc(doc(bannedDb, 'blocked_emails', 'banned@example.com')));
    await assertFails(getDocs(collection(bannedDb, 'blocked_emails')));
  });

  it('restricts analytics reads and blocked_emails writes to verified admins only', async () => {
    const guestDb = testEnv.unauthenticatedContext().firestore();
    const adminDb = testEnv.authenticatedContext('founder', {
      email: 'piyushsinghskd121@gmail.com',
      email_verified: true,
    }).firestore();

    // Valid append-only analytics event allowed
    await assertSucceeds(
      setDoc(doc(guestDb, 'analytics_events', 'evt-1'), {
        sessionId: '2026-12-25_abcdef1234',
        eventType: 'visit',
        label: 'Portal Visit',
        path: '/',
        uid: 'guest_123456',
        userName: 'Guest Visitor',
        userEmail: '',
        isGuest: true,
        device: 'mobile',
        createdAt: '2026-12-25T10:00:00.000Z',
        site: 'study.resence.in',
      })
    );

    // Analytics events are immutable (updates denied) and unreadable by non-admins
    await assertFails(updateDoc(doc(guestDb, 'analytics_events', 'evt-1'), { label: 'tampered' }));
    await assertFails(getDoc(doc(guestDb, 'analytics_events', 'evt-1')));

    // Verified admin can read analytics & manage blocklist
    await assertSucceeds(getDoc(doc(adminDb, 'analytics_events', 'evt-1')));
    await assertSucceeds(
      setDoc(doc(adminDb, 'blocked_emails', 'spam@example.com'), {
        email: 'spam@example.com',
        reason: 'Spam',
        blockedAt: '2026-12-25T10:00:00.000Z',
      })
    );

    // Default deny on any unknown collection
    await assertFails(getDoc(doc(adminDb, 'unknown_collection', 'doc1')));
    await assertFails(setDoc(doc(guestDb, 'unknown_collection', 'doc1'), { x: 1 }));
  });
});
