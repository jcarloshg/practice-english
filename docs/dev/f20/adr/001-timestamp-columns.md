# ADR-001 — Nullable timestamp columns stamped in code
Status: proposed.
**Context**: SQLite `ALTER TABLE ADD COLUMN` cannot use a non-constant default such as `CURRENT_TIMESTAMP`; old rows have no real date.
**Decision**: add `created_at` and `updated_at` as `TEXT NULL`; the repository writes `datetime.now(UTC).isoformat()` on insert/update; same migration style as `sqlite_practice_repository._add_missing_columns`.
**Consequences**: old rows are null until next update (UI "Unknown"); no invented dates; migration is idempotent. Alternative rejected: backfill from file mtime (not asked, may mislead) — see OQ-2.
