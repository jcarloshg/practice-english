# ADR 001 — Counter granularity and storage
**Context:** RS 2–3 want a counter per word to find the hardest words for the user. No user accounts exist.
**Options:** (A) one global row per word; (B) row per `(audio_id, word)` aggregated on read; (C) append-only click events.
**Decision:** B. It keeps audio context, gives the global ranking via `SUM`, and stays simple. C is richer but unneeded (history is out of scope).
**Consequences:** Ranking needs a `GROUP BY`; counters cascade-delete with their audio; can move to C later with a new adapter.
