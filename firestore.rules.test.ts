/**
 * Verification suite defining the 12 "Dirty Dozen" adversarial payloads
 * against Nia's UserProfile and UserPrivateInfo security invariants.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  targetPath: string;
  operation: 'get' | 'list' | 'create' | 'update';
  authUid: string | null;
  emailVerified: boolean;
  payload?: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_PAYLOADS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated profile read',
    targetPath: '/users/user_abc',
    operation: 'get',
    authUid: null,
    emailVerified: false,
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Cross-tenant user profile read',
    targetPath: '/users/user_other',
    operation: 'get',
    authUid: 'user_abc',
    emailVerified: true,
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Cross-tenant private PII read',
    targetPath: '/users/user_other/private/info',
    operation: 'get',
    authUid: 'user_abc',
    emailVerified: true,
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Unverified email account write',
    targetPath: '/users/user_abc',
    operation: 'create',
    authUid: 'user_abc',
    emailVerified: false,
    payload: {
      uid: 'user_abc',
      displayName: 'Test User',
      role: 'rider',
      neighborhood: 'Kilimani',
      mobilityFocus: 'wheelchair',
      onboardingComplete: true,
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Identity spoofing via mismatched uid field',
    targetPath: '/users/user_abc',
    operation: 'create',
    authUid: 'user_abc',
    emailVerified: true,
    payload: {
      uid: 'user_other',
      displayName: 'Spoofed User',
      role: 'rider',
      neighborhood: 'Kilimani',
      mobilityFocus: 'wheelchair',
      onboardingComplete: true,
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Shadow ghost field isAdmin injection',
    targetPath: '/users/user_abc',
    operation: 'create',
    authUid: 'user_abc',
    emailVerified: true,
    payload: {
      uid: 'user_abc',
      displayName: 'Test User',
      role: 'rider',
      neighborhood: 'Kilimani',
      mobilityFocus: 'wheelchair',
      onboardingComplete: true,
      isAdmin: true,
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Privilege escalation via invalid role enum',
    targetPath: '/users/user_abc',
    operation: 'create',
    authUid: 'user_abc',
    emailVerified: true,
    payload: {
      uid: 'user_abc',
      displayName: 'Test User',
      role: 'superadmin',
      neighborhood: 'Kilimani',
      mobilityFocus: 'wheelchair',
      onboardingComplete: true,
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Oversized displayName string poisoning (> 80 chars)',
    targetPath: '/users/user_abc',
    operation: 'create',
    authUid: 'user_abc',
    emailVerified: true,
    payload: {
      uid: 'user_abc',
      displayName: 'A'.repeat(200),
      role: 'rider',
      neighborhood: 'Kilimani',
      mobilityFocus: 'wheelchair',
      onboardingComplete: true,
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Path ID poisoning with disallowed characters',
    targetPath: '/users/bad$id*!',
    operation: 'create',
    authUid: 'bad$id*!',
    emailVerified: true,
    payload: {
      uid: 'bad$id*!',
      displayName: 'Test User',
      role: 'rider',
      neighborhood: 'Kilimani',
      mobilityFocus: 'wheelchair',
      onboardingComplete: true,
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Client-spoofed createdAt timestamp',
    targetPath: '/users/user_abc',
    operation: 'create',
    authUid: 'user_abc',
    emailVerified: true,
    payload: {
      uid: 'user_abc',
      displayName: 'Test User',
      role: 'rider',
      neighborhood: 'Kilimani',
      mobilityFocus: 'wheelchair',
      onboardingComplete: true,
      createdAt: '2020-01-01T00:00:00Z',
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Immutable createdAt mutation on update',
    targetPath: '/users/user_abc',
    operation: 'update',
    authUid: 'user_abc',
    emailVerified: true,
    payload: {
      createdAt: '2025-01-01T00:00:00Z',
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Invalid private subcollection document ID',
    targetPath: '/users/user_abc/private/ghost_doc',
    operation: 'create',
    authUid: 'user_abc',
    emailVerified: true,
    payload: {
      uid: 'user_abc',
      email: 'test@example.com',
      phone: '+254 712 000 000',
      emergencyContact: '',
    },
    expectedResult: 'PERMISSION_DENIED',
  },
];
