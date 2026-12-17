# ADR-002 — How a range is played accurately

Status: Proposed (needs the spike in design R1)

## Context
The loop must start and stop within 0.3 s of the range boundaries (NFR-003) and wait TWS within 0.3 s (NFR-002), on laptop and mobile browsers (NFR-005), with `.m4a` files.

## Options
1. **`HTMLAudioElement`**: set `currentTime = start`, play, stop when `currentTime >= end`, checked on `requestAnimationFrame` (not `timeupdate`, which fires about every 250 ms).
2. **Web Audio API**: decode the file into an `AudioBuffer`, play with `AudioBufferSourceNode.start(when, offset, duration)`. Sample-accurate, but needs the whole file decoded, more code, and pause/resume must be rebuilt.

## Decision
Option 1 behind the `AudioPlayer` port, with a timed spike. If the measured error exceeds 0.3 s on the target browsers, write a Web Audio adapter; no other code changes because of the port.

## Consequences
- Simple and enough for 3 short files if the spike passes.
- Background-tab and mobile throttling can hurt `requestAnimationFrame` and timers (design R2); test on a phone.
