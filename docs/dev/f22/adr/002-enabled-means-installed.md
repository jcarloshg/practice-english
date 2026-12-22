# ADR-002: "Enabled" means installed in Ollama

## Context
The raw file asks to show only enabled models and does not define them.

## Options
1. Ask Ollama (`GET /api/tags`), keeping models that can do `completion`.
2. A configured list (`ENABLED_MODELS` variable).

## Decision
Option 1 (assumption, see OQ-1): it matches what can really run and needs no setup.

## Consequences
Every installed text model is offered, including slow ones. An allow-list can later filter inside the same adapter.
