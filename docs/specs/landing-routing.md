---
type: feature
---
# Visitors land on a home page and signed-in users go straight to the checker

## Why
A first-time visitor needs a front door, and a returning signed-in user should
not have to see it again.

## Where it lives
- `apps/web/app/page.tsx` — the landing page at `/`
- `apps/web/app/login/page.tsx` — Google sign-in, sets where the user lands
- `apps/web/app/urlChecker/layout.tsx` — who is signed in, and sign out
- `apps/web/components/LogoutButton.tsx`

## Behavior
- Signed out, `/` shows the landing page with "Try it out" and "Sign in".
  Both go to `/login`.
- Signed in, `/` redirects to `/urlChecker`; the landing page is not shown.
- After Google sign-in the user lands on `/urlChecker`.
- `/urlChecker` shows "Signed in as <name or email>" and a sign-out button when
  signed in, and a "Sign in to save your history" link when signed out.
- After signing out the user lands on `/`.

## Examples
| State / action | Behavior |
|---|---|
| Signed out, opens `/` | Landing page |
| Signed out, clicks "Try it out" | `/login`, then Google |
| Signed in, opens `/` | Redirected to `/urlChecker` |
| Signed in, clicks "Sign out" | `/` landing page |
| Signed out, opens `/urlChecker` | Page loads; checks work; nothing saved |

## Verify
- `pnpm test`
- Signed out, open `/`: both buttons go to `/login`.
- Complete Google sign-in: you land on `/urlChecker` with your name shown.
- Signed in, open `/`: you end up on `/urlChecker`.
- Sign out: you land on `/`.

## Constraints & decisions
- "Try it out" and "Sign in" are the same route by choice. `/urlChecker` itself
  is not gated, so a signed-out visitor can still reach it by URL
  (see `docs/specs/checks/check-history.md`).

## Out of scope
Visual design of the landing page, and gating `/urlChecker` behind sign-in.
