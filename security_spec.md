# Security Specification (User Data Isolation)

## Data Invariants
1. Every document in `/users/{userId}/private/{docId}`, `/users/{userId}/preferences/{prefId}`, `/users/{userId}/juzStates/{juzId}`, and `/users/{userId}/bookmarks/{bookmarkId}` MUST carry `ownerId == userId == request.auth.uid`.
2. Users MUST be authenticated with a verified email (`request.auth.token.email_verified == true`) for all reads and writes.
3. No user may read, list, create, update, or delete another user's private profile, preferences, Juz progress, archive state, or saved bookmarks.
4. All IDs (`userId`, `docId`, `prefId`, `juzId`, `bookmarkId`) MUST match `^[a-zA-Z0-9_\-]+$` with length <= 128.
5. `createdAt` and `updatedAt` MUST match `request.time` on create; `createdAt` and `ownerId` are immutable on update and `updatedAt` MUST equal `request.time`.
6. Every string field MUST enforce `.size()` bounds and arrays (`searchHistory`) MUST be bounded (`<= 6`).

## Dirty Dozen Attack Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated read/write on `/users/uidA/bookmarks/1_1` (`request.auth == null`).
2. Cross-user read on `/users/uidA/private/profile` by `uidB` (`request.auth.uid == 'uidB'`).
3. Cross-user list query on `/users/uidA/bookmarks` by `uidB`.
4. Identity spoofing create on `/users/uidA/bookmarks/2_255` by `uidA` with `ownerId: 'uidB'`.
5. Unverified email spoof (`email_verified: false`) attempting write.
6. Shadow field injection (`{ ..., isAdmin: true }`) on user profile or preferences create/update.
7. Mutating immutable `ownerId` or `createdAt` on `/users/uidA/juzStates/1` update.
8. Forging client timestamp (`updatedAt` != `request.time`) on create or update.
9. Oversized string resource poisoning (`ayahSnippet` > 200 chars or `surahName` > 80 chars).
10. Unbounded `searchHistory` array injection (`searchHistory.size() > 6`) or non-string first element.
11. Out-of-range Juz number (`juz: 99`) on `UserJuzState` or `UserBookmark`.
12. Invalid `completionColor` enum value (`completionColor: 'red'`) or poisoned document ID (`bookmarkId` > 128 chars or containing invalid chars).
