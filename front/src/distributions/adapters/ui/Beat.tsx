import { useState, type ReactNode } from 'react'

/** Shows a value and beats it once each time it changes, not when it first appears. */
export function Beat({ children, render = (value) => value }: { children: string | number; render?: (value: string | number) => ReactNode }) {
  const [seen, setSeen] = useState({ value: children, changes: 0 })
  if (seen.value !== children) setSeen({ value: children, changes: seen.changes + 1 })

  return (
    // A new key per change restarts the animation. No motion if the user asks for less.
    <span key={seen.changes} data-beat={seen.changes > 0 || undefined} className={`inline-block rounded-sm has-[.katex-display]:block whitespace-pre-line ${seen.changes > 0 ? 'motion-safe:animate-[value-beat_500ms_ease-out]' : ''}`}>
      {render(children)}
    </span>
  )
}
