# Local servers

How the development machine is set up and how to start each piece again.

## What runs where

| Service | Port | How it runs here |
| --- | --- | --- |
| PostgreSQL 18 | 5432 | Installed on Windows as a service, database `curenear`, 20 migrations applied. |
| Dev web (`pnpm dev:web`) | 3000 | `next dev`. |
| Dev worker (`pnpm dev:worker`) | none | `tsx watch`, logs `worker_started` at boot. |
| Production web (`next start`) | 3101 | Built into `apps/web/.next-prod`, started with `next start`. |
| Local S3 (s3rver) | 9000 | Stand-in for MinIO; bucket `curenear`. |
| Mailpit | 1025 / 8025 | SMTP on 1025, web UI on <http://127.0.0.1:8025>. |

`GET /api/ready` returns 200 only when the database and S3 both answer. Check it after any restart:

```bash
curl -s http://127.0.0.1:3000/api/ready
```

## Object storage: s3rver instead of MinIO

The MinIO community binaries are no longer published (`dl.min.io` answers `410 Gone`), and
Docker is not installed on this machine. Development therefore uses [s3rver][s3rver], a
local S3-compatible server, kept outside the repo in `.tools/s3/` (gitignored).

- It listens on `127.0.0.1:9000`, which matches `S3_ENDPOINT` in `.env`.
- It creates the bucket named by `S3_BUCKET` (`curenear`).
- It registers the `S3_ACCESS_KEY_ID` / `S3_SECRET_ACCESS_KEY` pair from `.env`, so presigned
  uploads and downloads work. Nothing about the credentials is printed or committed.
- Objects are stored in `.tools/s3/data/`.

Start it:

```bash
cd .tools/s3 && node server.js
```

The `docker-compose.yml` stack still expects MinIO. On a machine with Docker, keep using
`docker compose up -d db minio minio-init mailpit`; the s3rver helper is only for this machine.

[s3rver]: https://github.com/jamhall/s3rver

## Mail

`SMTP_HOST=127.0.0.1` and `SMTP_PORT=1025` point at Mailpit, which is already unpacked in
`.tools/mailpit/`. Start it:

```bash
cd .tools/mailpit && ./mailpit.exe --smtp 127.0.0.1:1025 --listen 127.0.0.1:8025
```

Invitations, password resets and review notifications appear at <http://127.0.0.1:8025>.

## Development server

```bash
pnpm dev:web      # Next.js on http://localhost:3000
pnpm dev:worker   # outbox and pg-boss jobs
```

Both reload on file changes. Run one worker only: two workers on the same database take the same
jobs twice.

## Production build, checked locally

`next dev` and `next build` both write to `apps/web/.next`, so a build would disturb the running
dev server. `next.config.mjs` now reads `NEXT_DIST_DIR`, which lets the production build live in
`apps/web/.next-prod`:

```bash
NEXT_DIST_DIR=.next-prod pnpm --filter @curenear/web build
NEXT_DIST_DIR=.next-prod PORT=3101 APP_URL=http://localhost:3101 pnpm --filter @curenear/web start
```

Open <http://localhost:3101>. Port 3101 is used because 3001 and 3002 are taken by another
project on this machine.

Ports and settings for the production process come from the shell, not from `.env.local`:
`PORT`, `APP_URL`, `NEXT_DIST_DIR`, everything else from `apps/web/.env.local`.

## Checks used on this machine

```bash
curl -s http://127.0.0.1:3000/api/ready     # db + storage
bash scripts/smoke-test.sh                  # needs SMOKE_ADMIN_EMAIL / SMOKE_ADMIN_PASSWORD
```

The smoke test stops at the login step until you pass an account whose password is the current
one; the seeded password in `.env` returns 401 because the first login already forced a change.
