# repLedger

Full-stack training PWA for the Health area.

## Agent Policy

- Follow `areas/health/AGENTS.md` and preserve Health area rules.
- Use PostgreSQL as the active backend via Effect (`@effect/sql-pg` + `sqlc` with `sqlc-gen-effect`). Do not add SQLite or Drizzle persistence.
- Keep V1 training-only: no nutrition, Fitbit, Cronometer, or Google Health integration.
- Keep V1 focused on reliable logging, catalog/template editing, and volume math.
- Do not add automatic progression, live coaching, myo-reps, or deload/end-of-meso logic unless the user explicitly expands scope.
- Engineering wiki lives in `.wiki/` (see `.wiki/index.md`). Run `wiki-lint .wiki` after structural wiki edits.
- Local reference sources for Effect v4 and `@effect/ui` live in gitignored `vendor/` (`vendor/effect`, `vendor/ui`).

## Product Target

- Build toward "my own RP app for my system": mobile-first, dark UI, dense logging flow, fast tap targets, and app-like navigation.
- Use RP Hypertrophy as UX inspiration for screen intent and information architecture, not as the source of training logic.
- Primary screens: `Workout`, `Mesos`, `Templates`, `Exercises`.
- Prefer RP-style training flows over generic CRUD/dashboard layouts when they do not conflict with local training rules.

## Stack

- Unified TypeScript app under `src/`, bundled and checked with Vite+ (`vite-plus` via `npx vp`) and Node.js.
- Effect v4 (`effect`, `@effect/platform-node`, `@effect/sql-pg`).
- Query codegen & Postgres schema/migrations: `sqlc` (`sqlc.yaml` + `src/adapters/outbound/postgres/sql/` -> `src/adapters/outbound/postgres/gen/`) + Supabase CLI (`supabase/schemas/`, `supabase/migrations/`, `supabase/seed.sql`).
- UI: `@effect/ui`, `@effect/ui-kit`, `@effect/ui-devtools`, Tailwind CSS v4.
- Local wiring: root `docker-compose.yml` runs PostgreSQL 19 (or `npx supabase start` for Supabase CLI workflows).

## Architecture Rules

- Clean Architecture layout under `src/`:
  - `src/domain/`: pure training rules (coarse coefficients, myo-match set equivalents, family matching heuristic, volume math, feedback suggestions).
  - `src/contracts/`: shared Effect `Schema` DTOs (`TrainingSchemas.ts`), `HttpApi` (`TrainingApi.ts`), and `TrainingService` port.
  - `src/usecases/`: one file per command (`commands/`) or query (`queries/`).
  - `src/adapters/inbound/`: `http/TrainingApiLive.ts` and `ui/` (`App.ts`, `routes.ts`, `queries/`, `pages/`).
  - `src/adapters/outbound/postgres/`: `sql/` (`catalog.sql`, `workout.sql`, `mesocycles.sql`, `exercises.sql`) + `sqlc`-generated `gen/`.
  - `src/wiring/`: `ServerLive.ts`, `entry.server.ts`, `entry.client.ts`.
- Dependency direction: `adapters/inbound/` -> `contracts/` & `usecases/` -> `domain/`; `usecases/` -> `contracts/` & `adapters/outbound/postgres/gen/` & `domain/`; `wiring/` composes layers.
- Canonical muscles (`muscle_groups`), exercise families (`exercise_families`, `exercise_family_coefficients`), and default exercises (`exercises`, `exercise_muscle_coefficients`) are seeded in PostgreSQL via `supabase/seed.sql`.
- All TypeScript code type-checks under a single `tsconfig.json` (`strict: true`, `exactOptionalPropertyTypes: true`).

## V1 Training Rules

- Support only regular sets and myo-match.
- Do not require RIR for logging.
- Do not log myo-match mini-set reps.
- Myo-match set equivalents: `1 -> 1.0`, `2 -> 2.5`, `3 -> 4.5`, `4 -> 7.0`, `5 -> 10.0`.
- Regular sets count normally.
- Count volume by actual muscle using `src/domain/volume.ts` as the source of truth.
- Exercise coefficients are coarse V1 values: `0`, `0.5`, `0.75`, `1.0`.
- Feedback should affect proposed next-session suggestions, not mutate the current workout live.
- Show session effective volume, week-to-date volume, previous performance, and feedback summaries as facts.
