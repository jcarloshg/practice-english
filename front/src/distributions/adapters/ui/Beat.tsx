import { useState } from 'react'

/** Shows a value and beats it once each time it changes, not when it first appears. */
export function Beat({ children }: { children: string | number }) {
  const [seen, setSeen] = useState({ value: children, changes: 0 })
  if (seen.value !== children) setSeen({ value: children, changes: seen.changes + 1 })

  return (
    // A new key per change restarts the animation. No motion if the user asks for less.
    <span key={seen.changes} data-beat={seen.changes > 0 || undefined} className={`inline-block rounded-sm whitespace-pre-line ${seen.changes > 0 ? 'motion-safe:animate-[value-beat_500ms_ease-out]' : ''}`}>
      {children}
    </span>
  )
}
