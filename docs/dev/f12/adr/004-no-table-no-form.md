# ADR-004: No TanStack Table or Form for now

## Context
TS-003 applies to non-trivial tables (sorting, filtering, pagination, selection). TS-004 is SHOULD for forms with more than a couple of fields or cross-field validation.

## Options
1. Adopt both now. 2. Adopt neither; keep the list and native forms.

## Decision
Neither. The audio list has a text search only and no sort or pagination requirement. Forms are small, and Listening settings rely on native change events for live updates (f11), with validation owned by the domain (TS-013).

## Consequences
Fewer dependencies. If sort/pagination is requested, add `@tanstack/react-table` with state in router search params (TS-041) and a new ADR.
