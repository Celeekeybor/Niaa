# Nia Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Default-Deny Catch-All**: All paths not explicitly matched (`/databases/{database}/documents/{document=**}`) deny reads and writes.
2. **Owner-Only Identity & Verified Email**: Every read and write on `/users/{userId}` and `/users/{userId}/private/{docId}` requires `request.auth != null`, `request.auth.uid == userId`, and `request.auth.token.email_verified == true`.
3. **PII Isolation**: Email addresses, phone numbers, and emergency contacts are never stored in `/users/{userId}`. They are strictly isolated in `/users/{userId}/private/info` (`docId == 'info'`) with a Master Gate `get()` verifying parent ownership.
4. **Strict Schema & Key Whitelisting**: Both `create` and `update` execute `isValidUserProfile` / `isValidUserPrivateInfo` enforcing required keys, `hasOnly(...)` allowlists, type checks, enum bounds, regex IDs, and string `.size()` limits.
5. **Immutable Identity & Server Timestamps**: `uid` and `createdAt` cannot change after creation (`incoming().uid == existing().uid && incoming().createdAt == existing().createdAt`). `createdAt` (on create) and `updatedAt` (on create/update) must equal `request.time`.
6. **No Blanket List Scraping**: `allow list: if false;` on both `/users` and `/users/{userId}/private` prevents enumeration of user accounts or contact details.

## 2. The "Dirty Dozen" Adversarial Payloads (All Must Fail with `PERMISSION_DENIED`)
1. **Unauthenticated User Read**: `GET /users/user_abc` with `auth = null`.
2. **Cross-Tenant Profile Read**: `GET /users/user_other` as `user_abc`.
3. **Cross-Tenant PII Read**: `GET /users/user_other/private/info` as `user_abc`.
4. **Unverified Email Write**: `CREATE /users/user_abc` with `auth.token.email_verified = false`.
5. **Identity Spoofing on Create**: `CREATE /users/user_abc` with `uid: "user_other"`.
6. **Shadow / Ghost Field Injection**: `CREATE /users/user_abc` with extra `isAdmin: true` field.
7. **Invalid Role Escalation**: `CREATE /users/user_abc` with `role: "superadmin"`.
8. **Oversized String Resource Poisoning**: `CREATE /users/user_abc` with `displayName` length > 80 chars.
9. **Path ID Poisoning**: `CREATE /users/invalid$id!with*badchars` exceeding regex `^[a-zA-Z0-9_-]+$`.
10. **Client-Spoofed Timestamp**: `CREATE /users/user_abc` with `createdAt` set to a past timestamp instead of `request.time`.
11. **Immutable Field Tampering on Update**: `UPDATE /users/user_abc` attempting to alter `uid` or `createdAt`.
12. **Orphaned Private Subcollection Write / Invalid Doc ID**: `CREATE /users/user_abc/private/other_doc` or creating `/users/user_abc/private/info` without an existing `/users/user_abc` parent document.
