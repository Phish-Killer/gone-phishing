# @project/auth — identity / auth

Auth.js (v5) with Google sign-in, the Prisma adapter, and database sessions.
Shared "who is the current user?" logic for the web app.

## Public API

All exports come from `src/index.ts`:

| Export | What it does |
|---|---|
| `currentUserId()` | Returns the signed-in user's database id from the session, or `null` when signed out. Identity comes from the session only; no header or env var can supply it. |
| `handlers`, `auth`, `signIn`, `signOut` | Auth.js exports. `handlers` backs `api/auth/[...nextauth]`. |

The `session` callback in `src/auth.ts` copies the database user's id onto
`session.user.id`; `currentUserId()` reads it from there.

## Dependencies

- `next-auth`, `@auth/prisma-adapter` — Google OAuth and session storage
- `@project/db` — the Prisma client

## Consumers

- `apps/web` — via `@project/auth`
