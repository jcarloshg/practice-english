# ADR-002: shadcn files are copied once and restyled with an enforced rule set

## Context
shadcn copies source into the repo. Its defaults break Learnly rules: shadows on cards and buttons, 36px controls, `ring` focus, `dark:` colors, small text. The project rules (DS-010, DS-011, DS-021, DS-023, CP-052, UX-092) are mandatory.

## Options
1. Edit each component by hand and trust review. 2. Wrap every shadcn component in a Learnly component. 3. Edit the copied files once to follow a fixed rule set and add a test that fails when a component breaks it.

## Decision
Option 3. The rule set is `03.design.md` section 5. The architecture test `components-ui-rules.test.ts` reads every file in `components/ui` and fails on: a hex or `rgb(` color, `bg-muted`, a `shadow-` class outside the floating components list, `ring-offset`, `h-9`/`h-8`/`h-10` on controls, an import from a feature folder or `@tanstack/*`. Wrapping (option 2) doubles the component count and hides the shadcn API.

## Consequences
The kit stays close to upstream so `shadcn add` stays usable, and breaking the design system fails CI. Cost: the test list needs maintenance when shadcn changes class names.
