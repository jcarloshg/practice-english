# ADR 003 — New `words` feature with its own audio lookup port
**Context:** Clicks reference audios, which live in the `audios` feature.
**Options:** (A) add click code inside `audios`; (B) new `words` feature depending on a small `AudioLookup` port.
**Decision:** B. The port keeps `words` free of `audios` imports; an adapter wraps the audios repository at the composition root.
**Consequences:** One extra adapter; features evolve independently. Frontend stays in `audio-practice` because the script view is part of the same page.
