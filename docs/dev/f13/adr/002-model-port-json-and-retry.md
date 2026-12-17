# ADR-002: `WritingModel` port with JSON output and one retry

## Context
Small free models return inconsistent text (R1, R2). The application must never save an invalid score (FR-009, FR-018, NFR-003).

## Options
1. Parse free text with regexes. 2. Ask Ollama for JSON (`format: "json"`, `stream: false`) and validate it. 3. Structured-output schema in the Ollama request.

## Decision
Port `WritingModel` with `generate_sentence(grammar)` and `evaluate(grammar, sentence, answer)`. The Ollama adapter requests JSON (option 2, plus a JSON schema in the request if the chosen model supports it), parses it, and raises `InvalidModelReply` on bad JSON, missing fields or an empty text. The domain `Score` value object rejects values outside 0–100 (integers only; floats are rejected, not rounded). Use cases retry once on `InvalidModelReply`, then raise it. `ModelUnavailable` and `ModelTimeout` are never retried. User text goes in a delimited block of the prompt and is length-capped (NFR-005).

## Consequences
Retry policy lives in the application (testable with a fake model); parsing lives in the adapter. Prompts are versioned constants in the adapter. The cost is up to 2 model calls per request in the worst case, covered by the timeout budget.
