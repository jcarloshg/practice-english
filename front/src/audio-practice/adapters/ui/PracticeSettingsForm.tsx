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
    <fieldset className="rounded-2xl border border-border bg-surface p-6">
      <legend className="px-2 text-xl font-bold text-heading">Practice settings</legend>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {fields.map(({ key, label, hint }) => (
          <label key={key} className="flex flex-col gap-1 text-sm font-medium text-heading">
            {label}
            <input
              inputMode="decimal"
              value={values[key]}
              onChange={(e) => onChange({ ...values, [key]: e.target.value })}
              aria-describedby={`${key}-hint`}
              className="min-h-11 rounded-xl border border-border bg-bg px-3 py-2 text-base text-text"
            />
            <span id={`${key}-hint`} className="text-xs font-normal text-muted">
              {hint}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
