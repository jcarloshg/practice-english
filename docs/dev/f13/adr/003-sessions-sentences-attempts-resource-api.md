# ADR-003: Session / sentence / attempt data model and REST contract

## Context
The 12 flow steps save four things: grammar, sentence, answer, score + feedback (FR-003, 005, 010). The learner retries, and can ask for another sentence on the same grammar (FR-012..014).

## Options
1. One `practice` table, one row per attempt, repeating grammar and sentence. 2. Three tables: session, sentence, attempt. 3. Event log.

## Decision
Option 2 in SQLite, same file as the audio data (`DB_PATH`), created with `CREATE TABLE IF NOT EXISTS` like `word_clicks`. The session is saved **before** the model call (raw step 3.2); a failed sentence request leaves a session without a sentence, which the learner retries through `POST /write/sessions/{id}/sentences`. Sentences and attempts are saved only after a valid model reply. "Passed" is derived (`score >= PASS_SCORE`, constant 90), not stored.

## Consequences
Normalized, easy to read for history later. An orphan session is possible (grammar without sentence) and harmless. `GET /write/sessions/{id}` returns the whole conversation, which lets the front keep one query as the single source of truth (ADR-004).
