# ADR-004 — Tests live apart from the source, inside the feature

Status: Accepted (requested by the project owner, 2026-12-16)

## Context
Tests were written next to the code they check (`domain/range.test.ts`). The owner wants tests separated from source, in `front/src/audio-practice`.

## Options
1. **Colocated** (`x.ts` beside `x.test.ts`). Short imports; mixes tests with production code in every layer folder.
2. **`tests/` inside the feature**, mirroring the layers: `audio-practice/tests/{domain,application,adapters}`, plus the shared fakes. Production folders hold only production code, and the feature stays self-contained.
3. **`front/tests/audio-practice/`** outside `src`. Strongest separation, but the feature is split across two trees and the type-check and build configs must also include it.

## Decision
Option 2. The folder mirrors the hexagonal layers, so a test is easy to find, and the in-memory fakes of the ports sit in `tests/fakes.ts`. Tests still follow Arrange / Act / Assert.

## Consequences
- Imports in tests go up to the layer folder (`../../domain/range`); production code is unchanged.
- Tests may import any layer; no production file may import from `tests/`.
- Vitest finds the files with its default `*.test.*` pattern, so no config change.
- Adding a file to a layer means adding its test under the same layer name in `tests/`.
