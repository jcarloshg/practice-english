# ADR 001 — Match a copied right answer in the API and also hint the model

Status: proposed (OQ-1 and OQ-3 in `01.planning.md` await the owner).

## Context
The model returns a `right_answer` with every evaluation (RAW-1.1). The learner can type it back (RAW-1.3), but the next `evaluate` call judges the answer without knowing that earlier right answer, so a small model can score it below 90 (RAW-1.5). The cause is to be confirmed by the spike (R-1).

## Options
1. **Prompt only**: pass the earlier right answers to the model and tell it to accept them. Cheap, but a small model can still ignore it; the bug can come back.
2. **API match only**: compare the normalized answer with the saved right answers and skip the model on a match. Deterministic and fast; does nothing for near-matches.
3. **Both (chosen)**: the API matches first; on no match, the prompt also carries the reference answers, so near-matches are judged against what the tutor said.
4. **Fuzzy match** (edit distance): catches typos, but may pass wrong answers; rejected, no stated need.

## Decision
Option 3. Normalization is a pure domain function (trim, collapse whitespace, case-insensitive, no final `. ! ?`, typographic quotes and apostrophes folded). A match saves score 100 with fixed feedback and marks the sentence passed, without calling the model.

## Consequences
- Success criterion 1 no longer depends on the model's variation.
- A copied answer passes (R-2); the blurred right answer in the UI limits accidental copying.
- New outbound port method `right_answers(sentence_id)`; the SQLite and fake adapters change; no schema change.
- The prompt contract grows by one delimited block; the JSON reply is unchanged.
- If the saved right answer is itself wrong, a wrong answer passes (R-3); accepted, same trust level as showing it to the learner.
