import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export interface SettingsValues {
  tws: string
  tra: string
  start: string
  end: string
}

const fields: { key: keyof SettingsValues; label: string; hint: string }[] = [
  { key: 'tws', label: 'TWS (wait, seconds)', hint: 'Seconds to wait between rounds' },
  { key: 'tra', label: 'TRA (repetitions)', hint: 'Times to play before each wait' },
  { key: 'start', label: 'Range start (seconds, optional)', hint: 'Optional. Empty starts at the beginning' },
  { key: 'end', label: 'Range end (seconds, optional)', hint: 'Optional. Empty plays to the end' },
]

export function PracticeSettingsForm({
  values,
  onChange,
}: {
  values: SettingsValues
  onChange: (values: SettingsValues) => void
}) {
  return (
    <fieldset className="flex flex-col gap-4">
      <legend className="sr-only">Practice settings</legend>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {fields.map(({ key, label, hint }) => (
          <Label key={key} className="flex-col items-stretch text-sm">
            {label}
            <Input
              inputMode="decimal"
              value={values[key]}
              onChange={(e) => onChange({ ...values, [key]: e.target.value })}
              aria-describedby={`${key}-hint`}
            />
            <span id={`${key}-hint`} className="text-xs font-normal text-muted-foreground">
              {hint}
            </span>
          </Label>
        ))}
      </div>
    </fieldset>
  )
}
