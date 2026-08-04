# Intake Journal

A daily meal/snack journal (Good / Fair / Poor) with trends and top-foods views,
running on a Cloudflare Worker with D1 for storage.

## Project layout

```
worker/index.js   Worker: serves the static frontend + a small JSON API
public/index.html Frontend: single-file HTML/CSS/JS
schema.sql         D1 table definition
wrangler.jsonc      Worker + assets + D1 binding config
```

## One-time setup

1. Install dependencies:
   ```
   npm install
   ```

2. Log in to Cloudflare:
   ```
   npx wrangler login
   ```

3. Create the D1 database:
   ```
   npx wrangler d1 create meal-journal-db
   ```
   This prints a `database_id`. Copy it into `wrangler.jsonc` in place of
   `REPLACE_WITH_YOUR_DATABASE_ID`.

4. Apply the schema to the remote (production) database:
   ```
   npm run db:init:remote
   ```

## Local development

```
npm run dev
```

This runs the Worker locally with a local D1 replica. First time only, seed
the local database too:
```
npm run db:init:local
```

## Manual deploy (optional)

```
npm run deploy
```

Once Git-connected builds are set up (see below), you generally won't need this —
pushing to your main branch deploys automatically.

## Connecting Git for automatic deploys

See the walkthrough provided alongside this repo. In short: push this repo to
GitHub, then in the Cloudflare dashboard go to **Workers & Pages → Create →
Connect to Git**, pick the repo, and Cloudflare will detect `wrangler.jsonc`
and deploy on every push to `main`.

## Notes

- All entries are visible to anyone who can reach the Worker's URL — there's no
  login built in. Put this behind **Cloudflare Access** (Zero Trust) rather than
  rolling your own auth.
- D1 free tier: 5 GB storage, 5M rows read/day, 100K rows written/day — far more
  than a personal journal will use.
