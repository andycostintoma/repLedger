---
tags: [decision, architecture, effect]
status: active
last-verified: 2026-11-30
volatility: stable
---

# 001: Migrate to Effect v4, effect-qb, and @effect/ui

## Context

`repLedger` currently splits across a Go 1.26 gRPC backend (`backend/`), protobuf contracts (`proto/`), and a SvelteKit BFF/UI (`frontend/`). Maintaining three build/codegen pipelines (Go, buf/proto, sqlc, SvelteKit) slows iteration on a single-user app.

## Decision

Migrate side-by-side to a unified TypeScript stack built on:

- **Effect v4** (`Effect-TS/effect` `main`) for domain logic, services, and application runtime.
- **PostgreSQL + `sqlc` (`sqlc-gen-effect`) + Supabase CLI** (`supabase/schemas/001_training.sql`, `supabase/migrations/`, `supabase/seed.sql`, and `src/db/queries.sql` → `src/db/gen/`).
- **Effect UI** (`Effect-TS/ui`) for the mobile-first dark UI across `Workout`, `Mesos`, `Templates`, and `Exercises`.
- **Vite+ (`vite-plus`) with Node v24** (`npx vp`) as the unified toolchain (dev, build, check, test), pinned in `package.json`.
- **Gitignored `vendor/`** containing shallow clones of `effect`, `ui`, and `effect-qb` for local source inspection.

## Consequences

- Cutover completed: `backend/`, `proto/`, and `frontend/` were removed, and `AGENTS.md` / `README.md` were updated for the unified Effect stack.
- V1 training rules (regular sets, myo-match equivalents `1->1.0`, `2->2.5`, `3->4.5`, `4->7.0`, `5->10.0`, coarse coefficients `0`/`0.5`/`0.75`/`1.0`, no RIR required) remain unchanged.
- `AGENTS.md` and `README.md` architecture sections will be updated at cutover.
