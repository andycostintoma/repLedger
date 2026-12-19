---
tags: [decision, data, sqlite, postgres]
status: active
last-verified: 2026-11-30
volatility: stable
---

# 002: Preserve Legacy SQLite Data

## Context

Earlier iterations of `repLedger` stored logged sets in a local SQLite database before PostgreSQL became the active persistence layer (`backend/schema.sql`).

## Decision

- Keep PostgreSQL as the active persistence layer.
- Do not silently discard existing local SQLite logged sets.
- Defer any backfill/discard until an explicit one-time migration decision is made.

## Requirements When Migrating

If preserving legacy SQLite data:

1. Read from the old SQLite database explicitly in a one-time import script.
2. Write into PostgreSQL through the active application/query layer (not ad-hoc SQL dumps).
3. Verify row counts and key relationships after import.
