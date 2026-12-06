---
type: infrastructure
---

# Identity — the auth subsystem

Who the current user is, and how every server entry learns it.

## Today: Google OAuth, database sessions, and the dev identity stub

- Auth.js v5 provides Google OAuth sign-in and sign-out.
- The login page supports Google OAuth only.
- Username and password login and a separate signup page are not supported.
- Auth.js connects to PostgreSQL through the Prisma adapter.
- Authentication uses database sessions instead of JWT sessions.
- First sign-in creates a user with profile information from Google.
- Usernames are optional but unique when provided.
- The Account model links Google accounts to application users.
- The Session model stores authenticated user sessions in the database.
- Signing out removes the corresponding database session.

`packages/auth/` resolves the current user for application features from the
`x-user-id` header, then `DEV_USER_ID`, then a fallback — **deliberately naive**,
and guarded: it throws in production unless `ALLOW_DEV_IDENTITY` is set.
This is the auth seam's local stand-in (see [seams](seams.md)) and a planted lesson.

Google authentication is connected to database users, but application features
still use the dev identity stub instead of the authenticated session.

## Target: session-derived identity, only

- Public surface: landing, /login, /api/health, /api/auth/*. Everything else
  gated; signed-out API calls get 401, pages redirect to /login.
- Identity comes from the session **only**. The client never supplies a user
  id — no header, no param, no dev-only bypass: dev signs in like prod.
- Application features use the authenticated user's database ID.
- User-owned resources are scoped to the authenticated user.

The swap from stub to sessions is epic work — a `sign-in` ticket in the
app's feature epic executes it against this contract.

## Constraints & decisions

- One provider (Google); more is out of scope.
- Password-based authentication is out of scope for the MVP.
- User passwords and password hashes are not stored.
- After the swap, the string `x-user-id` appears nowhere in the codebase.
- Roles/admin, account deletion + export: future work with a privacy doc.

## Verify

- Sign in with Google and confirm the homepage displays the user's name.
- Confirm that the User, Account, and Session records exist in PostgreSQL.
- Confirm that Account and Session reference the correct User ID.
- Sign out and confirm the corresponding database session is removed.
- Sign in again with the same Google account and confirm no duplicate User
  or Account records are created.

## Key decisions

- [ADR-0003](../adr/0003-dev-identity-stub.md) — why the stub exists and how it's guarded.