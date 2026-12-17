# ADR-001: shadcn color names are aliases of the Learnly tokens

## Context
RAW-3 asks to respect the color schemas. shadcn components use semantic classes (`bg-background`, `text-muted-foreground`, `bg-accent`) backed by its own oklch variables. Learnly already has light and dark variables and utilities used across the app. Two names clash: Learnly `muted` is a text gray (shadcn: a surface) and Learnly `accent` is amber (shadcn: a hover surface).

## Options
1. Accept the shadcn palette and recolor later. 2. Replace the Learnly variables with shadcn names everywhere. 3. Keep the Learnly variables; map the shadcn utility names to them in `@theme inline`; resolve the two clashes by rule.

## Decision
Option 3. No Learnly variable or value changes. `--color-accent` becomes the hover surface (`tint-info`); the amber is exposed as `bg-reward` and its one user (`WordHero`) moves. `--color-muted` stays the text gray; shadcn's `bg-muted` is rewritten to `bg-bg` inside `components/ui`, and `muted-foreground` maps to the same gray. `shadcn init` output for colors is discarded.

## Consequences
One source of color, dark mode for free, and a new shadcn component needs no color work. Cost: two rewrites per newly added component (`bg-muted`, shadows) enforced by an architecture test; shadcn upgrades that overwrite a component need the same pass.
