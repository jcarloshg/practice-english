import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useState, type FormEvent } from 'react'
import type { ManagedAudio } from '../../domain/managed-audio'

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
        <Label className="flex-col items-stretch">
          Title
          <Input required value={title} onChange={(e) => setTitle(e.target.value)} />
        </Label>
      )}
      <Label className="flex-col items-stretch">
        {creating ? 'Audio file' : 'Replace audio file (optional)'}
        <Input
          type="file"
          accept=".mp3,.wav,.ogg,.m4a,audio/*"
          required={creating}
          onChange={(e) => setFile(e.target.files?.[0])}
        />
      </Label>
      <Label className="flex-col items-stretch">
        Script
        <Textarea value={script} onChange={(e) => setScript(e.target.value)} rows={8} className="leading-normal" />
      </Label>
      {error && (
        <Alert variant="destructive">{error}</Alert>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving…' : creating ? 'Add audio' : 'Save changes'}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
