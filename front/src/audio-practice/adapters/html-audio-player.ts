import type { Audio } from '../domain/audio'
import type { Range } from '../domain/range'
import type { AudioPlayer } from '../ports/outbound/audio-player'

type MediaElement = Pick<
  HTMLAudioElement,
  'src' | 'currentTime' | 'playbackRate' | 'preservesPitch' | 'duration' | 'play' | 'pause' | 'addEventListener' | 'removeEventListener'
>

// Checks the playhead every animation frame (~16 ms), well inside the 0.3 s target (NFR-003).
// Browsers stop animation frames in background tabs; the plain timer is the fallback there.
const nextTick = (callback: () => void) =>
  typeof requestAnimationFrame === 'function' ? requestAnimationFrame(callback) : setTimeout(callback, 10)

export class HtmlAudioPlayer implements AudioPlayer {
  private readonly element: MediaElement

  constructor(element: MediaElement = new Audio()) {
    this.element = element
  }

  load(audio: Audio): Promise<{ duration: number }> {
    const el = this.element
    return new Promise((resolve, reject) => {
      const cleanup = () => {
        el.removeEventListener('loadedmetadata', onLoaded)
        el.removeEventListener('error', onError)
      }
      const onLoaded = () => {
        cleanup()
        resolve({ duration: el.duration })
      }
      const onError = () => {
        cleanup()
        reject(new Error(`Cannot load ${audio.src}`))
      }
      el.addEventListener('loadedmetadata', onLoaded)
      el.addEventListener('error', onError)
      el.src = audio.src
    })
  }

  setPlaybackRate(rate: number) {
    this.element.preservesPitch = true
    this.element.playbackRate = rate
  }

  async playRange(range: Range | (() => Range), signal: AbortSignal): Promise<'ended' | 'aborted'> {
    const el = this.element
    const current = typeof range === 'function' ? range : () => range
    if (signal.aborted) return 'aborted'
    el.currentTime = current().start
    await el.play() // rejects if the browser blocks playback

    return new Promise((resolve) => {
      const finish = (outcome: 'ended' | 'aborted') => {
        signal.removeEventListener('abort', onAbort)
        el.removeEventListener('ended', onMediaEnded)
        resolve(outcome)
      }
      const onAbort = () => finish('aborted')
      const onMediaEnded = () => finish('ended')
      const check = () => {
        if (signal.aborted) return
        if (el.currentTime >= current().end) {
          el.pause()
          finish('ended')
        } else {
          nextTick(check)
        }
      }
      signal.addEventListener('abort', onAbort, { once: true })
      el.addEventListener('ended', onMediaEnded, { once: true })
      nextTick(check)
    })
  }

  pause() {
    this.element.pause()
  }

  position() {
    return this.element.currentTime
  }
}
