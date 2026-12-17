# ADR-003: No optimistic updates

## Context
TS-023 allows optimistic updates only with rollback and a visible failure message.

## Options
1. Optimistic delete/edit. 2. Invalidate after success.

## Decision
Invalidate after success (TS-022). Audio writes upload files and are infrequent, so the saving state is acceptable.

## Consequences
Simpler and safe; a short pending state is shown. Revisit if latency becomes a complaint.
