import { useState, type FormEvent } from 'react'
import type { ManagedAudio } from '../../domain/managed-audio'

const field = 'min-h-11 w-full rounded-xl border border-border bg-bg px-4 py-2 text-text'

/** Create (no `audio`) or edit form. Labels sit above the fields (CP-055). */
export function AudioForm({
  audio,
  saving,
  error,
  onSave,
  onCancel,
}: {
  audio?: ManagedAudio
  saving: boolean
  error?: string
  onSave: (values: { title: string; script: string; file?: File }) => void
  onCancel: () => void
}) {
  const [title, setTitle] = useState('')
  const [script, setScript] = useState(audio?.script ?? '')
  const [file, setFile] = useState<File>()
  const creating = !audio

  function submit(event: FormEvent) {
    event.preventDefault()
    onSave({ title, script, file })
  }

  return (
    <form onSubmit={submit} aria-label={creating ? 'Add audio' : `Edit ${audio.name}`} className="flex flex-col gap-4">
      {creating && (
        <label className="flex flex-col gap-2 font-medium text-heading">
          Title
          <input required value={title} onChange={(e) => setTitle(e.target.value)} className={field} />
        </label>
      )}
      <label className="flex flex-col gap-2 font-medium text-heading">
        {creating ? 'Audio file' : 'Replace audio file (optional)'}
        <input
          type="file"
          accept=".mp3,.wav,.ogg,.m4a,audio/*"
          required={creating}
          onChange={(e) => setFile(e.target.files?.[0])}
          className={`${field} py-2`}
        />
      </label>
      <label className="flex flex-col gap-2 font-medium text-heading">
        Script
        <textarea value={script} onChange={(e) => setScript(e.target.value)} rows={8} className={`${field} leading-normal`} />
      </label>
      {error && (
        <p role="alert" className="rounded-xl border border-error bg-error-bg px-4 py-3 text-error-text">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={saving}
          className="min-h-11 rounded-xl bg-primary px-6 font-semibold text-onprimary disabled:opacity-60"
        >
          {saving ? 'Saving…' : creating ? 'Add audio' : 'Save changes'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="min-h-11 rounded-xl border border-border px-6 font-semibold text-text hover:bg-bg active:bg-tint-info"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
