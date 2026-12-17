import {
  MAX_PLAYBACK_RATE,
  MIN_PLAYBACK_RATE,
  PLAYBACK_RATE_STEP,
} from '../../domain/playback-rate'

// Same label, box and hint styles as the fields in PracticeSettingsForm.
export function PlaybackRateSlider({ value, onChange }: { value: number; onChange: (rate: number) => void }) {
  return (
    <label className="flex flex-col gap-2 text-sm font-medium text-heading">
      <span>
        Speed (<span aria-live="polite">{value.toFixed(1)}x</span>)
      </span>
      <input
        type="range"
        min={MIN_PLAYBACK_RATE}
        max={MAX_PLAYBACK_RATE}
        step={PLAYBACK_RATE_STEP}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-describedby="playback-rate-hint"
        className="min-h-11 w-full rounded-xl border border-border bg-bg px-3 py-2 accent-primary"
      />
      <span id="playback-rate-hint" className="text-xs font-normal text-muted">
        From {MIN_PLAYBACK_RATE}x (slower) to {MAX_PLAYBACK_RATE}x (faster). Applies right away.
      </span>
    </label>
  )
}
