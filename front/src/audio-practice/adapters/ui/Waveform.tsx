import { useRef, type KeyboardEvent, type PointerEvent } from 'react'
import type { Range } from '../../domain/range'
import { dragRange, formatTime, moveHandle, nudgeHandle, selectionFromValues, type Handle } from '../../domain/range-selection'

interface WaveformProps {
  status: 'loading' | 'ready' | 'error'
  peaks: number[]
  duration: number
  /** Form values: the waveform shows the range they describe, if valid. */
  start: string
  end: string
  onRangeChange: (range: Range | undefined) => void
}

type Drag = { kind: 'new'; anchor: number } | { kind: 'handle'; handle: Handle }

const BAR_AREA = 100
const percent = (time: number, duration: number) => `${(time / duration) * 100}%`

export function Waveform({ status, peaks, duration, start, end, onRangeChange }: WaveformProps) {
  const area = useRef<HTMLDivElement>(null)
  const drag = useRef<Drag>(undefined)
  const selection = selectionFromValues(start, end, duration)

  if (status === 'loading')
    return (
      <div role="status" aria-label="Loading waveform" className="flex flex-col gap-2">
        <div aria-hidden="true" className="h-24 animate-pulse rounded-2xl bg-border" />
      </div>
    )
  if (status === 'error') return null // the page shows the error message

  const timeAt = (clientX: number) => {
    const rect = area.current!.getBoundingClientRect()
    return ((clientX - rect.left) / rect.width) * duration
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    const handle = (event.target as HTMLElement).closest<HTMLElement>('[data-handle]')?.dataset.handle as Handle | undefined
    drag.current = handle ? { kind: 'handle', handle } : { kind: 'new', anchor: timeAt(event.clientX) }
    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      // Capture is only a convenience to keep receiving moves outside the area.
    }
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current
    if (!current) return
    const time = timeAt(event.clientX)
    if (current.kind === 'new') {
      const range = dragRange(current.anchor, time, duration)
      if (range) onRangeChange(range)
    } else if (selection) {
      onRangeChange(moveHandle(selection, current.handle, time, duration))
    }
  }

  function onKeyDown(handle: Handle, event: KeyboardEvent) {
    if (!selection || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return
    event.preventDefault()
    const step = event.shiftKey ? 1 : 0.1
    onRangeChange(nudgeHandle(selection, handle, event.key === 'ArrowRight' ? step : -step, duration))
  }

  const barWidth = 1 / peaks.length
  return (
    <div className="flex flex-col gap-2">
      <div
        ref={area}
        data-testid="waveform-area"
        className="relative h-24 touch-none rounded-2xl border border-border bg-surface select-none"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={() => (drag.current = undefined)}
        onPointerCancel={() => (drag.current = undefined)}
      >
        <svg aria-hidden="true" viewBox={`0 0 1 ${BAR_AREA}`} preserveAspectRatio="none" className="h-full w-full text-muted">
          {peaks.map((peak, i) => {
            const height = Math.max(2, peak * BAR_AREA)
            return <rect key={i} x={i * barWidth} y={(BAR_AREA - height) / 2} width={barWidth * 0.7} height={height} fill="currentColor" />
          })}
        </svg>
        {selection && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 bg-primary/25"
              style={{ left: percent(selection.start, duration), width: percent(selection.end - selection.start, duration) }}
            />
            {(['start', 'end'] as const).map((handle) => (
              <div
                key={handle}
                role="slider"
                tabIndex={0}
                data-handle={handle}
                aria-label={handle === 'start' ? 'Range start' : 'Range end'}
                aria-orientation="horizontal"
                aria-valuemin={0}
                aria-valuemax={duration}
                aria-valuenow={selection[handle]}
                aria-valuetext={formatTime(selection[handle])}
                onKeyDown={(event) => onKeyDown(handle, event)}
                className="absolute inset-y-0 flex w-5 -translate-x-1/2 cursor-ew-resize justify-center"
                style={{ left: percent(selection[handle], duration) }}
              >
                <span className="h-full w-1 rounded bg-primary" />
                <span className="absolute top-1/2 h-6 w-3 -translate-y-1/2 rounded border-2 border-surface bg-primary" />
              </div>
            ))}
          </>
        )}
      </div>
      <div className="flex items-center justify-between gap-2 text-sm">
        <p className="text-muted">
          {selection
            ? `Selected: ${formatTime(selection.start)} – ${formatTime(selection.end)}`
            : 'Drag on the waveform to select a range. No range plays the whole audio.'}
        </p>
        {selection && (
          <button
            type="button"
            onClick={() => onRangeChange(undefined)}
            className="min-h-11 rounded-xl border border-border px-3 font-medium hover:bg-bg active:bg-tint-info"
          >
            Clear range
          </button>
        )}
      </div>
    </div>
  )
}
