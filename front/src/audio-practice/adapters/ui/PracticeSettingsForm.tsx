export interface SettingsValues {
  tws: string
  tra: string
  start: string
  end: string
}

const fields: { key: keyof SettingsValues; label: string }[] = [
  { key: 'tws', label: 'TWS (wait, seconds)' },
  { key: 'tra', label: 'TRA (repetitions)' },
  { key: 'start', label: 'Range start (seconds, optional)' },
  { key: 'end', label: 'Range end (seconds, optional)' },
]

export function PracticeSettingsForm({
  values,
  onChange,
}: {
  values: SettingsValues
  onChange: (values: SettingsValues) => void
}) {
  return (
    <div className="grid grid-cols-2 gap-4">
      {fields.map(({ key, label }) => (
        <label key={key} className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          {label}
          <input
            inputMode="decimal"
            value={values[key]}
            onChange={(e) => onChange({ ...values, [key]: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>
      ))}
    </div>
  )
}
