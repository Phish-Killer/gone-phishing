---
type: feature
---
# A signed-in user sees what they have checked

## Why
People want to look back at what they have already checked.

## Where it lives
- `apps/web/app/urlChecker/` — the History box
- `apps/web/app/api/urls/` — saves a check
- `apps/web/app/api/emailAI/` — saves an email check
- `apps/web/app/api/history/` — returns the user's checks
- `packages/domain/src/queries/history.ts`
- `packages/db/` — the `CheckHistory` table

## Behavior
- A successful URL check by a signed-in user saves the URL as typed, trimmed, and
  whether it was listed at that moment.
- A successful AI email analysis by a signed-in user saves the sender's address
  (empty if missing or invalid), the verdict and the safety rating. The email
  text, summary and reasons are never saved.
- A check that is rejected or whose lookup fails saves nothing.
- If saving fails, the check still returns its result and the failure is logged.
- The History box shows the user's newest 20 checks, newest first, each with
  its time. A URL check shows "FOUND" or "NOT FOUND"; an email check shows the
  verdict and safety rating. A URL entry with no saved
  result shows no label.
- A user sees only their own checks.
- Signed out, checks work, nothing is saved, and `GET /api/history` answers 401.
- Saved checks are never part of the phishing list.

## Examples
| State / input | Behavior |
|---|---|
| Signed in, checks `https://example.com` | It appears at the top of History |
| Signed out, checks `https://example.com` | Result shown; nothing saved |
| Signed in, submits `example.com` | Rejected; nothing saved |
| Signed in, analyzes an email with no sender | Saved as "Email (no sender given)" |
| 21 saved checks | The 20 newest are shown |

## Verify
- `pnpm test:integration`
- Signed in, check a URL and reload `/urlChecker`: it is still listed.
- Signed out, `curl -i http://localhost:3000/api/history` answers 401.

## Constraints & decisions
- History is its own table, not a link to `URL`, so user input is never
  reported as listed and list imports cannot erase history.
- Only the AI's verdict and rating are kept for emails, because email text and
  anything quoted from it can be private.
- The address-only lookup (`/api/emails`) saves nothing; no screen calls it.
- The saved result is never recomputed, and is never shown
  as "safe". It reflects the list at the time of the check.

## Out of scope
Deleting history and paging beyond 20 do not exist yet.
