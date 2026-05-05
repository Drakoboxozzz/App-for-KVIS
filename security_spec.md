# Security Specification - An app for studies

## 1. Data Invariants
- **Ownership**: All documents in `userStats`, `mastery`, and `sessions` must belong to the `request.auth.uid`.
- **Mastery Range**: `mastery` field in `mastery` collection must be `>= 0` and `<= 100`.
- **Immutability**: `userId` and `topicId` fields are immutable after creation.
- **Timestamps**: `lastReviewedAt` and `date` should be validated against `request.time` where appropriate.

## 2. The "Dirty Dozen" Payloads (Denial Tests)

1.  **Identity Spoofing**: Create `userStats` with a `userId` that isn't mine.
2.  **Mastery Overflow**: Set `mastery` to `150`.
3.  **Mastery Underflow**: Set `mastery` to `-10`.
4.  **Cross-User Read**: Read another user's `mastery` document.
5.  **Unauthorized Session Deletion**: Delete someone else's study session.
6.  **Admin Escalation**: Attempt to set a hypothetical `isAdmin` field in `userStats`.
7.  **Ghost Field Injection**: Add `cheatMode: true` to a `mastery` update.
8.  **ID Poisoning**: Use a 2KB string as a `topicId`.
9.  **Stale Timestamp**: Set `lastReviewedAt` to a date in the past during a "just reviewed" update.
10. **Anonymous Access**: Attempt to read any collection without being logged in.
11. **Streak Manipulation**: Manually set `streak` to `9999` without proper session increment. (Note: difficult to enforce logic-wise without functions, but we ensure owner-only write).
12. **Unverified Email**: Access data if `email_verified` is false (if required).

## 3. Implementation Strategy
- Use `isValidId` for all path variables.
- Use `isValidUserStats`, `isValidMastery`, `isValidSession` helpers.
- Use `affectedKeys().hasOnly()` for all update operations.
