# ADR-002: One sticky region holds the header and the pinned current sentence

## Context
RAW-4 asks to keep the header and the Spanish sentence sticky. In f13 the sentence is a list item of the conversation (`SentenceMessage`), and the page scrolls as a whole (the `main` of `App` is not a scroll container). Sticky list items would unstick when their list ends, losing the sentence while the learner types in the composer below the list.

## Options
1. Make each `SentenceMessage` `position: sticky` inside the list. 2. One sticky wrapper in `WritePage` containing the header and a copy of the current sentence, leaving the list as is. 3. The same wrapper, and the list omits the pinned sentence's own item.

## Decision
Option 3. `WritePage` renders a wrapper `sticky top-0 z-10 bg-bg border-b border-border max-h-[40vh] overflow-y-auto` with the compact header (back link, h1) and `PinnedSentence` for the newest sentence. `Conversation` receives `pinnedSentenceId` and skips that sentence's item (its attempts stay in the list, right under the pinned region). With no sentence the wrapper holds only the header. Page scroll stays on the document, so no nested scroll container is added.

## Consequences
The sentence stays visible while reading attempts and while typing, and is read once by screen readers. Older sentences keep their place in the list. The cost is that the newest sentence's own card moves out of the list; the DOM order becomes header, pinned sentence, older history, current attempts. The 40vh cap and `scroll-margin` keep content and focus from being hidden (CP-073, WCAG 2.4.11). jsdom cannot check sticky position, so a manual pass at 390/768/1280 px is part of done.
