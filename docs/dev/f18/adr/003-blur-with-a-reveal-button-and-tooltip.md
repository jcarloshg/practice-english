# ADR 003 — Blurred right answer as a button with a tooltip

Status: proposed (OQ-4, OQ-5).

## Context
RAW-3 wants the right answer blurred until the learner clicks it, with a tooltip. Blur is visual only; the text must stay accessible and the state must not rely on blur alone (UX-013).

## Options
1. **CSS blur on the text, click handler on a `div`**: not keyboard operable. Rejected (UX-010).
2. **Real `button` wrapping the text with a blur utility, `aria-expanded`, shadcn `Tooltip`** (chosen).
3. **Hide the text and show a "Show" button**: no blur as asked. Rejected.

## Decision
Option 2. `RightAnswer` keeps its label and icon; the text sits inside a `button` (min 44px tall) with `blur-sm` and `select-none` while hidden. A `Tooltip` (existing `components/ui/tooltip.tsx`) explains how to reveal it. The "Show" or "Hidden" status is also written as text next to the label. The revealed state is local `useState` per attempt; no persistence.

## Consequences
- The text is still in the DOM and read by screen readers (R-5, accepted).
- Needs a `TooltipProvider` near the page (checked at implementation).
- No transition, so `prefers-reduced-motion` is satisfied.
