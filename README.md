# Gone Phishing

Gone Phishing is a phishing analysis tool that keeps users who want a second
opinion on suspicious emails or links safe from threats.

**Live:** https://gone-phishing.happybay-733dee2c.northcentralus.azurecontainerapps.io/

![Link check showing a known phishing site](docs/images/link-check.png)

## What it does

- **Check a link:** see whether its domain is in a database of known phishing
  sites. Paths are not compared, and "not found" does not mean safe.
- **Analyze an email:** paste up to 2,000 characters and get an AI safety rating
  (safe to open, proceed with caution or do not open), a verdict, a summary, the
  reasons and a recommended action.
- **Sign in with Google:** optional for checking, needed to keep a history
  ([spec](docs/specs/auth.md)).
- **See your history:** your 20 newest checks. The email text is never saved
  ([spec](docs/specs/checks/check-history.md)).

![AI analysis of a suspicious email](docs/images/email-analysis.png)

## Prerequisites

Gone Phishing runs on Node.js (CI uses Node 24) and uses pnpm as its package
manager. Install both before you continue.

## Run it locally

No Docker needed. The database and storage run on your machine.

Link checks work without any keys. Sign-in and email analysis need these in
`apps/web/.env.local` (never commit this file):

```bash
AUTH_SECRET=          # openssl rand -base64 32
AUTH_URL=http://localhost:3000
AUTH_GOOGLE_ID=       # Google OAuth web client
AUTH_GOOGLE_SECRET=
CLASSROOM_AI_URL=     # AI service for email analysis
CLASSROOM_AI_KEY=
```

In the Google Cloud Console, add `http://localhost:3000/api/auth/callback/google`
as an authorized redirect URI.

```bash
pnpm install
pnpm prisma:generate     # typed DB client
pnpm dev                 # web + worker + your own Postgres + Azurite
```

Once the local services are ready, open a second terminal and load the phishing
list. Without it, every link comes back "not found".

```bash
pnpm db:import-phishing  # safe to re-run; skips entries already loaded
```

Check it worked: `http://localhost:3000/api/health` → `{"status":"ok","db":"ok"}`.

Before you push: `pnpm test && pnpm test:integration && pnpm typecheck && pnpm build`.
Stop `pnpm dev` before building, because both write to `apps/web/.next`.

## How it's built

A Next.js web app serves the pages and API routes. Postgres, accessed through
Prisma, holds users, sessions, check history and the known phishing list. Email
analysis calls an external AI service. A background worker is in place but does
not process any jobs yet. Merges to `main` deploy to Azure Container Apps
([spec](docs/specs/deploy.md)). Deploying does not load the phishing list; run
the import against the production database separately.

The deeper story lives in the docs, organized by the question you're asking:
decisions in [`docs/adr/`](docs/adr/), behavior in [`docs/specs/`](docs/specs/),
history in [`docs/postmortems/`](docs/postmortems/), procedures in
[`docs/runbooks/`](docs/runbooks/). Start at [`docs/README.md`](docs/README.md).

## Team

- Brian Zhang: [@Brian-Zhg](https://github.com/Brian-Zhg)
- Hector Garcia: [@hgarciasoftware](https://github.com/hgarciasoftware)
- Arunavo Chowdhury: [@iamarunavo](https://github.com/iamarunavo)
- Zhiling Chen: [@zhilingchen-elden](https://github.com/zhilingchen-elden)

## Third-party data

The phishing feeds in `packages/db/data/` are sourced from
[Phishing.Database](https://github.com/Phishing-Database/Phishing.Database)
and are licensed under the MIT License. See
[`packages/db/data/LICENSE`](packages/db/data/LICENSE) for the license and
copyright notices.

## Contributing

Workflow, ground rules, and the documentation system: [`CONTRIBUTING.md`](CONTRIBUTING.md).
Agent conventions (any harness): [`AGENTS.md`](AGENTS.md).

---

<sub>Built on the CTP C12 full-stack starter — Next.js · Prisma · Postgres · Azure.</sub>
