import { useEffect, useRef } from 'react'

const nearBottomPx = 96

const distanceToBottom = () => document.documentElement.scrollHeight - (window.scrollY + window.innerHeight)

/**
 * Keeps the newest message in view. `change` is any value that changes when a message is added. The end marker is scrolled
 * into view on the first render and whenever the reader was near the bottom; a reader who scrolled up is left alone.
 */
export function useStickToBottom(change: unknown) {
  const end = useRef<HTMLDivElement>(null)
  const following = useRef(true)
  const first = useRef(true)

  useEffect(() => {
    const onScroll = () => {
      following.current = distanceToBottom() <= nearBottomPx
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const wasFirst = first.current
    first.current = false
    if (!wasFirst && !following.current) return
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    end.current?.scrollIntoView?.({ block: 'end', behavior: wasFirst || reduced ? 'auto' : 'smooth' })
  }, [change])

  return end
}
