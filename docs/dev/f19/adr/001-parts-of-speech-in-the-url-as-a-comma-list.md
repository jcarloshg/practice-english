# ADR 001 — Keep the selected parts of speech in the URL as a comma list

Status: proposed.

## Context
RAW-4 navigates to `/write/practice` "with the selected topic", and the learner can then select more (RAW-4.3). The selection must survive a reload and work with the back button (UX-050).

## Options
1. **Router state** (navigation state): lost on reload, not shareable.
2. **Search param as an array** (`parts=["nouns","verbs"]`): the default TanStack encoding; ugly URL.
3. **Search param as a comma string** (`parts=nouns,verbs`) validated to a typed array (chosen).
4. **One param per key** (`nouns=1`): clutters the URL.

## Decision
Option 3. `validateWriteSearch` reads a string or an array, keeps known unique keys in table order, and returns `undefined` when none remain. Toggling a row replaces the URL; opening a card pushes it.

## Consequences
- Deep links and reload work; the back button returns to `/write`.
- Unknown keys are ignored, so the URL can never put free text into the prompt.
- The `session` param still wins when both are present (R-5).
