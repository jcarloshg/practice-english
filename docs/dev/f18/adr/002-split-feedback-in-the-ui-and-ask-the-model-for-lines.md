# ADR 002 — Bullet feedback: the model asks for lines, the front splits on lines

Status: proposed (OQ-2).

## Context
`feedback` is one free-text string (up to 2000 chars). RAW-2.1 wants bullet points. Old attempts are already saved as free text.

## Options
1. **Change the API to return a list**: schema and contract change, old rows need migration. Rejected: NFR-103.
2. **Front splits on line breaks and strips markers** (chosen), plus a prompt line asking the model for "- " lines.
3. **Front splits on sentences**: breaks on abbreviations and numbers (R-4). Rejected.

## Decision
Option 2. The split lives in the front domain as a pure function (`feedbackPoints`), the component renders `ul/li`. The API contract and the database do not change.

## Consequences
- Old attempts work unchanged; a one-line feedback is a one-item list.
- If the model ignores the prompt, the UI still renders correctly, only with fewer bullets.
