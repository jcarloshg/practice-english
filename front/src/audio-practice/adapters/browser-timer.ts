import type { Timer } from '../ports/outbound/timer'

export class BrowserTimer implements Timer {
  wait(seconds: number, signal: AbortSignal): Promise<'elapsed' | 'aborted'> {
    return new Promise((resolve) => {
      if (signal.aborted) return resolve('aborted')

      const onAbort = () => {
        clearTimeout(id)
        resolve('aborted')
      }
      const id = setTimeout(() => {
        signal.removeEventListener('abort', onAbort)
        resolve('elapsed')
      }, seconds * 1000)
      signal.addEventListener('abort', onAbort, { once: true })
    })
  }
}
