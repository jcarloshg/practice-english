# ADR-001: The right answer comes in the same evaluation reply and is required

## Context
RAW-1/2 ask the model to return the right answer together with the feedback. f13 ADR-002 sets strict JSON parsing, one retry on a bad reply, and nothing saved on failure. The right answer must also survive a reload, and old attempts exist without it.

## Options
1. A second model call that only asks for the right answer. 2. One call; the reply gets a third field `right_answer`; required like `score` and `feedback`. 3. One call; the field is optional (saved as NULL when missing).

## Decision
Option 2. `Evaluation` gains `right_answer` (raw, unvalidated). `ask_for_evaluation` builds `RightAnswer` (1–500 chars) and turns `InvalidRightAnswer` into `InvalidModelReply`, so the existing single retry and the existing 502 message apply. The value is stored in a new nullable column `write_attempts.right_answer`, added idempotently at start-up (f14 pattern); old rows stay NULL and the front shows no block for them. The API field is `right_answer: string | null`.

## Consequences
One model call per attempt, one place for validation, no new error type. The cost is that a model which often omits the field makes attempts fail more; the smoke script measures it and OQ-1 can relax the rule to option 3 by changing one function. The right answer is the model's suggestion and is not checked against the score (known limit, R2).
