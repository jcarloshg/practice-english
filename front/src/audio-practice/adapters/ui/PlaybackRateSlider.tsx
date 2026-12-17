import {
  MAX_PLAYBACK_RATE,
  MIN_PLAYBACK_RATE,
  PLAYBACK_RATE_STEP,
} from '../../domain/playback-rate'

export function PlaybackRateSlider({ value, onChange }: { value: number; onChange: (rate: number) => void }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3 text-sm font-medium text-heading">
        <label htmlFor="playback-rate">Speed</label>
        <output htmlFor="playback-rate" aria-live="polite" className="font-semibold text-text">
          {value.toFixed(1)}x
        </output>
      </div>
      <input
        id="playback-rate"
        type="range"
        min={MIN_PLAYBACK_RATE}
        max={MAX_PLAYBACK_RATE}
        step={PLAYBACK_RATE_STEP}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-describedby="playback-rate-hint"
        className="min-h-11 w-full accent-primary"
      />
      <span id="playback-rate-hint" className="text-xs font-normal text-muted">
        From {MIN_PLAYBACK_RATE}x (slower) to {MAX_PLAYBACK_RATE}x (faster). Applies right away.
      </span>
    </div>
  )
}
