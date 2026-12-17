# ADR-004: Front `writing` feature: mutations plus one conversation query

## Context
f12 put server state in TanStack Query inside adapters (TS rules). The chat must show the grammar, sentence and every attempt, and must not copy server data into `useState` (TS-001).

## Options
1. Keep the chat list in a local reducer, appended from each mutation result. 2. Mutations invalidate one `GET session` query, and the list renders from the query. 3. Optimistic updates.

## Decision
Option 2. `/write` accepts an optional typed search param `?session=<id>`. With no param it loads the latest session (`GET /write/sessions/latest`), and an empty result is the empty state. Starting a practice is a mutation that, on success, navigates to `?session=<id>`; the conversation is one query (`useConversation`). Submitting an answer or asking for a new sentence are mutations that invalidate `writeKeys.session(id)`. No optimistic updates: a score must come from the server (consistent with f12 ADR-003). The only local UI state is the text being typed.

## Consequences
Deep link, browser back and resume after reload or a later visit work (UX-050, FR-023, OQ-5 decided: resume from the DB). The cost is one extra GET after each mutation, which is cheap against a model call.
