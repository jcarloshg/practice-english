# ADR-001: `/write` becomes the home list; the chat moves to `/write/practice`

## Context
f13 made `/write` the chat and resumed the latest session when no `?session` was given (FR-023). f14 (RAW-1, RAW-4) wants `/write` to be a home with the list of practiced sentences and a "New practice" button that navigates to another page.

## Options
1. Keep the chat at `/write`, add the list inside it. 2. `/write` is the home, the chat moves to `/write/practice` (same `?session` search param). 3. Make the list a child route under `/write` with an outlet.

## Decision
Option 2. Two sibling routes: `/write` → `WriteHomePage`, `/write/practice` → `WritePage`. The sidebar and Home card keep `/write` (the nav stays current on `/write/practice` through fuzzy matching). With no `?session`, `/write/practice` starts a new practice and does not resume the latest one (resume is now the list). `GET /write/sessions/latest` stays in the API unused by the front; `getLatestConversation` is left in the port for now and can be removed later.

## Consequences
"New practice" is a real page change with browser back working (UX-050). f13 tests that assert the latest-session resume on `/write` are changed on purpose. No API change is needed for the move. Open question OQ-4 can switch the default back to "resume latest".
