# ADR-002: Store `status` and `model` on `write_sentences`

## Context
RAW-6 asks for a sentence state Passed|Pending, and RAW-7 for a DB column that tells which model trained the sentence. f13 derived "passed" from attempts (`score >= 90`). The project has no migration tool.

## Options
1. Keep `passed` derived and only add `model`. 2. Store `status` (`pending|passed`) and `model` as columns, with one writer. 3. A new table for sentence metadata.

## Decision
Option 2. `write_sentences.status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','passed'))` and `write_sentences.model TEXT NULL`. Columns are added at repository start-up with `PRAGMA table_info` checks (idempotent); `status` is backfilled from attempts in the step that adds it. `SubmitAttempt` is the only writer of `status` (`mark_passed` when `score >= PASS_SCORE`, once passed it stays passed). `WritingModel.name` gives the model stored at generation. `passed` stays in the API payload, derived from `status`.

## Consequences
The list can filter and read state without joining attempts for it, and the raw's "new state" exists in the DB. The cost is a second source of truth next to the attempts, covered by one writer and tests (89 stays pending, 90 passes, backfill). Old rows have `model = NULL`, shown as "Unknown model". Changing `PASS_SCORE` later needs a re-backfill (a deliberate step, not automatic).
