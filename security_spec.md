# Security Specification — KanalKit Cloud Sync

## Data Invariants
1. Every document under `/users/{userId}/projects/{projectId}` is strictly private to the authenticated, email-verified user whose `request.auth.uid == userId`.
2. `id` must match the path `{projectId}` and conform to `^[a-zA-Z0-9_\-]+$` (max 128 chars).
3. `ownerId` must equal `request.auth.uid` on create and remain immutable on update.
4. `createdAt` must equal `request.time` on create and remain immutable on update; `updatedAt` must equal `request.time` on create and update.
5. No arbitrary shadow fields are permitted (`hasAll` + `hasOnly` on create; `affectedKeys().hasOnly(...)` on update).
6. All strings are strictly bounded in size to prevent resource exhaustion / Denial of Wallet.
7. Uploaded images (`bgImage`, `subjectImage`) are stripped to `null` before cloud writes so Firestore documents remain compact and never hold large base64 blobs.
8. Default-deny catch-all blocks access to every undefined path.

## Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated read/write**: `request.auth == null` attempting `get`, `list`, `create`, `update`, or `delete`.
2. **Unverified email write/read**: `request.auth.token.email_verified == false` attempting to access `/users/{uid}/projects/{id}`.
3. **Cross-user get/list**: User A attempting to read or list `/users/{userB}/projects`.
4. **Cross-user create/update/delete**: User A attempting to write inside `/users/{userB}/projects/{id}`.
5. **Owner spoofing**: User A creating a project under their own path with `ownerId: userB`.
6. **Project ID mismatch**: Creating `/users/{uid}/projects/proj-1` with body `id: "proj-2"`.
7. **ID poisoning**: Document ID containing invalid characters or length > 128 chars (e.g., 1.5KB string or `"bad/id$"`).
8. **Shadow/ghost field injection**: Including `isAdmin: true` or `plan: "enterprise"` on create or update.
9. **Immutable field tampering**: Changing `ownerId`, `id`, or `createdAt` during an `update`.
10. **Forged client timestamp**: Setting `createdAt` or `updatedAt` to a client timestamp instead of `serverTimestamp()`.
11. **Oversized string / list poisoning**: Sending `niche` > 300 chars, `title` > 120 chars, or `nameIdeas` with > 12 entries.
12. **Type poisoning**: Sending `thumbnailAbEnabled: "yes"`, `banner: "not-a-map"`, or `banner.bgImage: "data:image/png;base64,..."`.
