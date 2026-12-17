# ADR-001: TanStack Query (+ devtools, + vitest-axe for tests)

## Context
Server state is fetched in useEffect and copied into useState on three pages (TS-001).

## Options
1. Keep hand-written effects. 2. SWR. 3. TanStack Query.

## Decision
Add `@tanstack/react-query` and `@tanstack/react-query-devtools` (dev only); `vitest-axe` as a dev dependency for TS-053. Pin exact resolved versions in `pnpm-lock.yaml`.

## Consequences
Caching, retry and invalidation are explicit. Hooks are adapters; domain and application untouched. Replacing Query means rewriting only `adapters/query/*`.
