# ADR 002 — A static catalog and a grammar text, with no API change

Status: proposed (OQ-2 and OQ-3 in `01.planning.md` await the owner).

## Context
The 9 parts of speech come from a table in the raw file. Continue must "request sentences using the Parts of Speech selected" and "continue as now" (RAW-4.6, RAW-4.7). Today a practice starts from a free-text grammar of at most 200 characters.

## Options
1. **New API field or endpoint** (`parts: [...]`): the server owns the topic; more work, a contract and schema change.
2. **Catalog in the front, grammar text built from it** (chosen): `POST /write/sessions { grammar: "Parts of speech: Nouns, Verbs" }`.
3. **Catalog in the API**: a new read endpoint; no need for static content.

## Decision
Option 2. The catalog is a pure domain module in the front; the use case, gateway and API are unchanged. One sentence per Continue.

## Consequences
- No API, schema or prompt change; the saved practice shows the grammar text like any other.
- The 200-character limit is respected by construction (tested with all 9).
- Quality depends on the model understanding the text (R-1); the spike decides if the role must be added.
- A later move to a server catalog only replaces the domain module.
