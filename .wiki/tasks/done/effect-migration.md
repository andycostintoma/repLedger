---
kind: tombstone
tags: [migration, effect, vite-plus]
status: done
last-verified: 2026-11-30
volatility: stable
---

# Effect Stack Migration (Completed)

## Goal

Migrate `repLedger` side-by-side from Go 1.26 + gRPC + SvelteKit to Effect v4 + `effect-qb` + `@effect/ui` using Vite+ (`vp`) with Node v24, and remove `backend/`, `proto/`, and `frontend/` at parity.

## Outcome

- Migrated domain rules (`src/domain/`), `effect-qb/postgres` schema & repository (`src/db/`), `HttpApi` (`src/api/`, `src/server/`), and 4 `@effect/ui` screens (`src/pages/`).
- Preserved `schema.sql` at repo root and updated `docker-compose.yml` for PostgreSQL.
- Removed `backend/`, `proto/`, and `frontend/`.
- Replaced `PLAN.md` with `.wiki/`.

## Links

- [001-effect-stack-migration](../../shared/decisions/001-effect-stack-migration.md)
- [backlog](../../shared/backlog.md)
