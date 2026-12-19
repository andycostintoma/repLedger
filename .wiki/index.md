---
tags: [wiki, index]
status: active
last-verified: 2026-11-30
volatility: current
---

# repLedger Engineering Wiki

Working memory and task state for `repLedger`. Code is the source of truth.

## Tasks

- [done/effect-migration](tasks/done/effect-migration.md) - Completed migration from Go + gRPC + SvelteKit to Effect v4, `effect-qb`, `@effect/ui`, and Vite+ on Node.

## Shared

- [backlog](shared/backlog.md) - Remaining product, data-migration, and test work carried over from `PLAN.md`.
- [001-effect-stack-migration](shared/decisions/001-effect-stack-migration.md) - ADR for migrating to Effect v4 + `effect-qb` + `@effect/ui` with Vite+ and gitignored `vendor/`.
- [002-preserve-legacy-sqlite-data](shared/decisions/002-preserve-legacy-sqlite-data.md) - ADR preserving older local SQLite logs until an explicit migration/discard decision.
