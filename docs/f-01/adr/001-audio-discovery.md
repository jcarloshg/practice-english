# ADR-001 — How the front discovers audio files

Status: Proposed (pending Q-H7)

## Context
FR-002 requires listing the `.m4a` files the owner copies into `front/`. A browser page cannot list a folder (PL R1). The first audio, `Once 02.m4a`, is in `front/public`, which Vite serves as-is and cannot glob.

## Options
1. **`import.meta.glob` over `src/assets/audios/*.m4a`.** Vite resolves the list at build time; new files appear after reload with no code change (matches SC3 in PL).
2. **Hand-written `audios.json` manifest** next to files in `public/`. Works without moving files, but the owner must edit it on every new audio.
3. **Script that generates the manifest** before dev and build. No manual edits, but adds a script and a build step.

## Decision
Option 1. It meets "copy audios and they appear" with no extra tooling. It needs the audios moved to `src/assets/audios/`.

## Consequences
- Audios are bundled (hashed filenames); fine for 3 files, heavy if the set grows large (then reconsider option 3).
- A restart or rebuild is needed to see new files in dev if added while Vite runs (the glob updates on file-system events, so usually it picks them up).
- Only `ViteAudioCatalog` knows about Vite; replacing it needs no domain or application change.
