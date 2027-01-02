import { useEffect, useState } from 'react'

const STEP_MS = 1000

/** A walk over the values 0 to `last`: Run, Pause, Prev, Next and Run instantly. */
export function useWalk(last: number, start: number) {
  const [position, setPosition] = useState(start)
  const [playing, setPlaying] = useState(false)
  // A smaller `last` pulls the walk back with it.
  const current = Math.min(position, last)
  const running = playing && current < last

  useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => {
      setPosition(current + 1)
      if (current + 1 >= last) setPlaying(false)
    }, STEP_MS)
    return () => clearTimeout(timer)
  }, [running, current, last])

  const goTo = (value: number) => {
    setPosition(value)
    setPlaying(false)
  }

  return {
    current,
    running,
    /** Goes on from the current value, or starts again at 0 when the end was reached. */
    run: () => {
      if (current >= last) setPosition(0)
      setPlaying(true)
    },
    pause: () => setPlaying(false),
    prev: () => goTo(Math.max(0, current - 1)),
    next: () => goTo(Math.min(last, current + 1)),
    runInstantly: () => goTo(last),
    goTo,
  }
}
