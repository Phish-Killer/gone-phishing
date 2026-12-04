---
type: infrastructure
---

# Identity — the auth subsystem

Who the current user is, and how every server entry learns it.

## Today: Google OAuth and the dev identity stub

- Auth.js v5 provides Google OAuth sign-in and sign-out.
- The login page supports Google OAuth only.
- Username and password login and a separate signup page are not supported.
- Authentication currently uses JWT sessions.

`packages/auth/` resolves the current user for application features from the
`x-user-id` header, then `DEV_USER_ID`, then a fallback — **deliberately naive**,
and guarded: it throws in production unless `ALLOW_DEV_IDENTITY` is set.
This is the auth seam's local stand-in (see [seams](seams.md)) and a planted lesson.

Google authentication is not yet connected to database users or application
feature access.

## Target: session-derived identity, only

- Auth.js v5 + Prisma adapter, database sessions, Google OAuth (one provider).
- Public surface: landing, /login, /api/health, /api/auth/*. Everything else
  gated; signed-out API calls get 401, pages redirect to /login.
- Identity comes from the session **only**. The client never supplies a user
  id — no header, no param, no dev-only bypass: dev signs in like prod.
- First sign-in creates the user (name/avatar from Google).
- Usernames are optional but unique when provided.
- Account and Session models support OAuth accounts and database sessions.

The swap from stub to sessions is epic work — a `sign-in` ticket in the
app's feature epic executes it against this contract.

## Constraints & decisions

- One provider (Google); more is out of scope.
- Password-based authentication is out of scope for the MVP.
- User passwords and password hashes are not stored.
- After the swap, the string `x-user-id` appears nowhere in the codebase.
- Roles/admin, account deletion + export: future work with a privacy doc.

## Key decisions

- [ADR-0003](../adr/0003-dev-identity-stub.md) — why the stub exists and how it's guarded.