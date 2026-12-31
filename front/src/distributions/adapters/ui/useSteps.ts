import { useEffect, useState } from 'react'

const STEP_MS = 1000

/** A simulation that runs one step at a time: Run, Pause, Prev, Next and Clean over a list of results. */
export function useSteps<T>(draw: () => T) {
  const [history, setHistory] = useState<ReadonlyArray<T>>([])
  // Results that Prev took back, latest first to return. Next brings them back before drawing new ones.
  const [undone, setUndone] = useState<ReadonlyArray<T>>([])
  // How many steps Run still has to add.
  const [remaining, setRemaining] = useState(0)

  const next = () => {
    const back = undone.at(-1)
    const result = back === undefined ? draw() : back
    setHistory((current) => [...current, result])
    if (back !== undefined) setUndone(undone.slice(0, -1))
  }

  useEffect(() => {
    if (remaining === 0) return
    const timer = setTimeout(() => {
      next()
      setRemaining(remaining - 1)
    }, STEP_MS)
    return () => clearTimeout(timer)
    // One timer per step: each change of `remaining` schedules the following one with fresh state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining])

  return {
    history,
    running: remaining > 0,
    hasUndone: undone.length > 0,
    next,
    prev: () => {
      if (history.length === 0) return
      setUndone([...undone, history[history.length - 1]])
      setHistory(history.slice(0, -1))
    },
    /** The first step shows at once, the rest every second. */
    run: (count: number) => {
      next()
      setRemaining(count - 1)
    },
    runInstantly: (count: number) => {
      setUndone([])
      const results = Array.from({ length: count }, draw)
      setHistory((current) => [...current, ...results])
    },
    pause: () => setRemaining(0),
    clear: () => {
      setHistory([])
      setUndone([])
      setRemaining(0)
    },
  }
}
