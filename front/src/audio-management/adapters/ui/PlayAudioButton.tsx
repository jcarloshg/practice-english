import { Button } from '@/components/ui/button'
import { Pause, Play } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

/** Previews an audio from its URL. Only one preview plays at a time per button; leaving the page stops it. */
export function PlayAudioButton({ name, src }: { name: string; src: string }) {
  const element = useRef<HTMLAudioElement>(undefined)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(
    () => () => {
      element.current?.pause()
    },
    [],
  )

  async function toggle() {
    if (!element.current) {
      const audio = new Audio(src)
      audio.addEventListener('ended', () => setPlaying(false))
      audio.addEventListener('pause', () => setPlaying(false))
      audio.addEventListener('play', () => setPlaying(true))
      element.current = audio
    }
    setFailed(false)
    try {
      if (playing) element.current.pause()
      else await element.current.play()
    } catch {
      setPlaying(false)
      setFailed(true)
    }
  }

  return (
    <>
      <Button
        type="button"
        size="icon"
        aria-label={`${playing ? 'Pause' : 'Play'} ${name}`}
        aria-pressed={playing}
        onClick={() => void toggle()}
        className="rounded-full bg-tint-primary text-primary-text"
      >
        {playing ? <Pause size={20} aria-hidden="true" /> : <Play size={20} aria-hidden="true" />}
      </Button>
      {failed && (
        <span role="alert" className="text-sm text-error-text">
          Could not play this audio.
        </span>
      )}
    </>
  )
}
