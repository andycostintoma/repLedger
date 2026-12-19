---
tags: [backlog, product, testing]
status: active
last-verified: 2026-11-30
volatility: current
---

# repLedger Backlog

Incomplete work carried over from `PLAN.md` (excluding Go/sqlc-specific items superseded by [001-effect-stack-migration](decisions/001-effect-stack-migration.md)).

## Data Migration

- Decide whether to migrate old local SQLite data or reseed/backfill from source; see [002-preserve-legacy-sqlite-data](decisions/002-preserve-legacy-sqlite-data.md).

## Product Work

- Replace primary/secondary exercise-muscle editing with full per-muscle coefficients: `0`, `0.5`, `0.75`, `1.0`.
- Make templates editable.
- Seed the current split as real template sessions.
- Polish workout logging flow.
- Audit volume correctness against the health wiki rules and current split.
- Add progression suggestions only after logging and volume math are reliable.

## Test Coverage

- Domain tests for volume math, myo-match equivalents, family coefficient defaults, and feedback suggestion rules.
- Persistence/integration tests around command validation and PostgreSQL queries.
- UI/presentation tests around mapping and logging flows likely to regress.
