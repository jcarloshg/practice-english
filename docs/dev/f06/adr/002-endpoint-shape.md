# ADR 002 — Click endpoint shape
**Context:** The client must report a clicked word.
**Options:** (A) `POST /audios/{id}/words/{word}/clicks`; (B) `POST /audios/{id}/clicks` with JSON `{word}`.
**Decision:** A, matching FR-003: no body, resource-oriented, word validated by `Word` and URL-encoded by the client.
**Consequences:** Words limited to a safe charset (letters, digits, apostrophe, hyphen), which also fits NFR-002. Switching to B only touches the router and gateway adapters.
