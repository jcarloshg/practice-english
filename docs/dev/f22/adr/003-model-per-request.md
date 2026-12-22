# ADR-003: The model travels with each request; the browser remembers it

## Context
The choice must survive reloads. There is one local learner and no accounts.

## Options
1. Optional `model` in each request; preference in `localStorage`.
2. A server setting (`PUT /write/model`) saved in SQLite.

## Decision
Option 1: the API stays stateless and requests without `model` behave as before.

## Consequences
The preference is per browser. Clearing storage returns to the default.
