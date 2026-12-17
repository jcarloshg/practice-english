import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import {
  MAX_PLAYBACK_RATE,
  MIN_PLAYBACK_RATE,
  PLAYBACK_RATE_STEP,
} from '../../domain/playback-rate'

// Same label, box and hint styles as the fields in PracticeSettingsForm.
export function PlaybackRateSlider({ value, onChange }: { value: number; onChange: (rate: number) => void }) {
  return (
    <div className="flex flex-col gap-2">
      <Label id="playback-rate-label" className="text-sm">
        Speed (<span aria-live="polite">{value.toFixed(1)}x</span>)
      </Label>
      <Slider
        min={MIN_PLAYBACK_RATE}
        max={MAX_PLAYBACK_RATE}
        step={PLAYBACK_RATE_STEP}
        value={[value]}
        onValueChange={([rate]) => onChange(rate)}
        aria-labelledby="playback-rate-label"
        aria-describedby="playback-rate-hint"
      />
      <span id="playback-rate-hint" className="text-xs font-normal text-muted-foreground">
        From {MIN_PLAYBACK_RATE}x (slower) to {MAX_PLAYBACK_RATE}x (faster). Applies right away.
      </span>
    </div>
  )
}
