# ADR-003 — Hexagonal layout for a small front-only feature

Status: Proposed (pending Q-H10)

## Context
The architecture rule makes hexagonal mandatory for every feature, back and front. This feature is small, front-only, and due today with one developer (PL R4).

## Options
1. **Full hexagonal layout** (domain, application, ports, adapters, composition root) as in the design.
2. **One React component with hooks** holding the loop logic, and the audio element used directly. Fastest, but the loop logic is coupled to the DOM and timers and is hard to test.
3. **Hexagonal, but merged files** (fewer files: one `ports.ts`, one `use-cases.ts`), keeping the same layers and dependency rule.

## Decision
Option 1, with option 3 allowed to cut file count if time is short. No exception is recorded: the rule applies, and the loop (the part with real rules) is testable without a browser through fake `AudioPlayer` and `Timer`.

## Consequences
- More files for a small feature.
- The loop, pause and resume rules can be unit-tested with no DOM.
- Replacing the audio technology needs only a new adapter.
