# ADR-002: TanStack Router, code-based route tree

## Context
TS-002 requires TanStack Router with typed routes and search params. The app uses react-router-dom.

## Options
1. File-based routes with the Vite plugin (codegen). 2. Code-based route tree. 3. Keep react-router-dom (violates TS-002).

## Decision
Add `@tanstack/react-router` and `@tanstack/react-router-devtools` (dev only). Code-based tree in `src/router/`: no plugin or generated files for 7 routes. Remove `react-router-dom` after migration.

## Consequences
Typed `search` for `/listening?audio=`. Not-found and error components are defined once. Router is created only in `main.tsx`.
