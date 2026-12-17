# ADR-001: Keep the pinned sentence, and draw the learner's bubble with a tint, not the green fill

- Status: Proposed (defaults for OQ-1 and OQ-2; the owner can change them)
- Date: 2026-12-17

## Context
Chat apps usually fill the sender's bubble with the brand color and show every message in the thread. This project has two rules against copying that: f15 pinned the current Spanish sentence under the header and left it out of the thread so it is read once; and the Learnly rule DS-001 says green (`--primary`) is only for the main action and the current location.

## Decision
1. Keep the pinned sentence (f15 FR-214, FR-215). Older sentences are tutor bubbles in the thread; the newest one lives in the sticky header.
2. The learner's bubble uses `--tint-primary` with `--primary-text` (a tint for the background, dark text on it, DS-004). The send button is the only green-filled element.
3. The sender is shown by label ("Tutor", "You") and side, never by color alone.

## Consequences
- The thread starts with answers when the sentence is the pinned one; the header supplies the question. This is less like a messenger, more compact on mobile.
- If the owner wants the sentence as a bubble too, the pinned region can be dropped (reverses f15 FR-214/215) or the pinned text can be a short "jump to" label; this is a small, isolated change.
- No new token is needed; contrast pairs already exist.
