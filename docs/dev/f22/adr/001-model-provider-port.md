# ADR-001: A `WritingModels` port picks the model for each call

## Context
Use cases receive one `WritingModel` at startup. The learner now chooses it per request.

## Options
1. A new `WritingModels` port: `select(name) -> WritingModel`.
2. Add a `model` argument to `generate_sentence` and `evaluate`.

## Decision
Option 1. `WritingModel` and its `name` stay as they are.

## Consequences
Three use-case constructors change, with their tests. A second provider would only need a new adapter.
