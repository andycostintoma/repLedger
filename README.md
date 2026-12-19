# repLedger

A personal, mobile-first strength-training app for logging workouts and making training volume visible.

repLedger focuses on the training ledger: exercises, sets, mesocycles, performance history, and effective volume per muscle. It is an early-stage, single-user project, not a production-ready hosted service.

## Current functionality

- Log regular and myo-match sets, then finish a workout.
- Organize training into mesocycles and template mesocycles.
- Browse, create, rename, and edit per-muscle coefficients (`0`, `0.5`, `0.75`, `1.0`) for exercises.
- View session effective volume, week-to-date volume, and muscle workload feedback.
- Generate and accept/ignore next-session suggestions.
- Mobile-first dark UI built with `@effect/ui`.

See [.wiki/shared/backlog.md](.wiki/shared/backlog.md) for remaining product and data-migration work.

## Architecture

```text
Browser (@effect/ui) → HttpApi (/api/*) → Effect TrainingService → sqlc (Effect SqlSchema) → PostgreSQL
```

| Directory | Responsibility |
| --- | --- |
| `src/domain/` | Pure training rules (volume math, set equivalents, family matching, feedback rules) |
| `src/contracts/` | Shared `Schema` DTOs, `HttpApi` contract, and `TrainingService` port |
| `src/usecases/` | One file per command (`commands/`) and query (`queries/`) |
| `src/adapters/inbound/` | HTTP handlers (`http/`) and `@effect/ui` screens (`ui/`) |
| `src/adapters/outbound/postgres/` | `sql/` (`catalog.sql`, `workout.sql`, `mesocycles.sql`, `exercises.sql`) and `sqlc`-generated `gen/` |
| `src/wiring/` | Effect `Layer` composition (`ServerLive.ts`) and Vite+ entrypoints (`entry.*.ts`) |
| `supabase/` | Declarative schema (`schemas/`), SQL migrations (`migrations/`), and `seed.sql` |

## Run locally

Prerequisites: Docker with Compose and Node.js (`v24+`). On Nix-managed machines, provide Node.js through Nix rather than global package installs.

```sh
git clone https://github.com/andycostintoma/repLedger.git
cd repLedger
docker compose up -d
npm install
npm run db:migrate
npx vp dev
```

Compose starts PostgreSQL on port `5432`. The migration command applies the schema and seed data. Open the URL printed by Vite+ (normally `http://localhost:5173`).

### Configuration

| Variable | Used by | Default |
| --- | --- | --- |
| `PG_URL` | PostgreSQL connection (`src/wiring/ServerLive.ts`) | `postgres://training_user:training_pass@localhost:5432/training?sslmode=disable&search_path=training,public` |

The default database credentials are for local development only. Do not expose this setup publicly.

To stop PostgreSQL without deleting data:

```sh
docker compose down
```

## Development checks

```sh
npx tsc --noEmit
npx vp check
npx vp test run
npx vp build
npm run sqlc
```

## Scope and roadmap

Near-term work is reliable logging, editable workout templates, accurate muscle-volume accounting, and integration tests. Migration of older local SQLite logs remains an explicit decision; PostgreSQL is the active persistence layer, and existing logs should not be discarded implicitly.

Nutrition integrations, live coaching, and automatic progression are outside the current V1 scope. See [.wiki/index.md](.wiki/index.md) for the engineering wiki and [AGENTS.md](AGENTS.md) for architecture constraints.

## License

[MIT](LICENSE).
