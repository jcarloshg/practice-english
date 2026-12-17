import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Card, Skeleton } from '../../../audio-practice/adapters/ui/Card'
import { Message } from '../../../audio-practice/adapters/ui/Message'
import type { ManagedAudio } from '../../domain/managed-audio'
import { matchesQuery } from '../../domain/managed-audio'
import type { AudioManagementUseCases } from '../../ports/inbound/use-cases'
import { AudioForm } from './AudioForm'
import { Modal } from './Modal'
import { PlayAudioButton } from './PlayAudioButton'

type Editor = { mode: 'create' } | { mode: 'edit'; audio: ManagedAudio }

const secondary = 'inline-flex min-h-11 items-center gap-2 rounded-xl border border-border px-4 font-semibold text-text hover:bg-bg active:bg-tint-info'
const destructive = 'inline-flex min-h-11 items-center gap-2 rounded-xl border border-error px-4 font-semibold text-error-text hover:bg-error-bg'

/** Bare icon: no border or background, a 44px target; only the icon color changes on hover. */
const iconOnly = (color: string) => `inline-flex h-11 w-11 items-center justify-center bg-transparent ${color}`

export function ManageAudiosPage({ useCases }: { useCases: AudioManagementUseCases }) {
  const [audios, setAudios] = useState<ManagedAudio[]>([])
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [loadError, setLoadError] = useState<string>()
  const [query, setQuery] = useState('')
  const [editor, setEditor] = useState<Editor>()
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string>()
  const [confirming, setConfirming] = useState<string>()
  const [notice, setNotice] = useState<string>()

  type Loaded = Awaited<ReturnType<AudioManagementUseCases['list']['execute']>>
  const show = useCallback((result: Loaded) => {
    if (result.ok) {
      setAudios(result.value)
      setStatus('ready')
    } else {
      setLoadError(result.error.message)
      setStatus('error')
    }
  }, [])
  const load = useCallback(async () => show(await useCases.list.execute()), [show, useCases])

  useEffect(() => {
    void useCases.list.execute().then(show)
  }, [show, useCases])

  function retry() {
    setStatus('loading')
    void load()
  }

  async function save(values: { title: string; script: string; file?: File }) {
    if (!editor) return
    setSaving(true)
    setFormError(undefined)
    const result =
      editor.mode === 'create' && values.file
        ? await useCases.create.execute({ title: values.title, file: values.file, script: values.script })
        : editor.mode === 'edit'
          ? await useCases.update.execute(editor.audio.id, { script: values.script, file: values.file })
          : undefined
    setSaving(false)
    if (!result) return
    if (!result.ok) return setFormError(result.error.message)
    setEditor(undefined)
    setNotice(editor.mode === 'create' ? `Added "${result.value.name}".` : `Saved "${result.value.name}".`)
    await load()
  }

  async function remove(audio: ManagedAudio) {
    const result = await useCases.remove.execute(audio.id)
    setConfirming(undefined)
    if (!result.ok) return setNotice(result.error.message)
    setNotice(`Deleted "${audio.name}".`)
    await load()
  }

  const visible = audios.filter((audio) => matchesQuery(audio, query))

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-[28px] leading-tight font-bold text-heading">Manage audios</h1>
        <button
          type="button"
          onClick={() => {
            setNotice(undefined)
            setFormError(undefined)
            setEditor({ mode: 'create' })
          }}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-6 font-semibold text-onprimary"
        >
          <Plus size={20} aria-hidden="true" /> Add audio
        </button>
      </div>

      <div aria-live="polite">{notice && <Message text={notice} tone="info" />}</div>

      {editor && (
        <Modal
          title={editor.mode === 'create' ? 'Add audio' : `Edit ${editor.audio.name}`}
          onClose={() => !saving && setEditor(undefined)}
        >
          <AudioForm
            key={editor.mode === 'edit' ? editor.audio.id : 'new'}
            audio={editor.mode === 'edit' ? editor.audio : undefined}
            saving={saving}
            error={formError}
            onSave={(values) => void save(values)}
            onCancel={() => setEditor(undefined)}
          />
        </Modal>
      )}

      <Card id="audios" title="Audios">
        <label className="flex flex-col gap-2 font-medium text-heading">
          Search audios
          <span className="relative">
            <Search size={20} aria-hidden="true" className="absolute top-3 left-4 text-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Title, id or a word in the script"
              className="min-h-11 w-full rounded-xl border border-border bg-bg py-2 pr-4 pl-12 font-normal text-text"
            />
          </span>
        </label>

        {status === 'loading' && (
          <div role="status" aria-label="Loading audios" className="flex flex-col gap-2">
            <Skeleton className="h-12" />
            <Skeleton className="h-12" />
            <Skeleton className="h-12" />
          </div>
        )}
        {status === 'error' && (
          <div className="flex flex-col items-start gap-3">
            <Message text={loadError ?? ''} />
            <button type="button" onClick={retry} className={secondary}>
              Try again
            </button>
          </div>
        )}
        {status === 'ready' && audios.length === 0 && (
          <p className="text-muted">There are no audios yet. Use “Add audio” to upload the first one.</p>
        )}
        {status === 'ready' && audios.length > 0 && visible.length === 0 && (
          <div className="flex flex-col items-start gap-3">
            <p className="text-muted">No audio matches “{query}”.</p>
            <button type="button" onClick={() => setQuery('')} className={secondary}>
              Clear search
            </button>
          </div>
        )}
        {status === 'ready' && visible.length > 0 && (
          <ul className="flex flex-col divide-y divide-border">
            {visible.map((audio) => (
              <li key={audio.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                {audio.src && <PlayAudioButton name={audio.name} src={audio.src} />}
                <div className="min-w-0 flex-1 basis-64">
                  <p className="font-semibold text-heading">
                    {audio.name} <span className="font-normal text-muted">#{audio.id}</span>
                  </p>
                  <p className="truncate text-sm text-muted">{audio.script || 'No script yet'}</p>
                </div>
                {confirming === audio.id ? (
                  <div className="flex flex-wrap items-center gap-2" role="group" aria-label={`Confirm deleting ${audio.name}`}>
                    <span className="text-sm text-text">Delete the audio and its script?</span>
                    <button type="button" onClick={() => void remove(audio)} className={destructive}>
                      <Trash2 size={20} aria-hidden="true" /> Confirm delete
                    </button>
                    <button type="button" onClick={() => setConfirming(undefined)} className={secondary}>
                      Keep
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      aria-label={`Edit ${audio.name}`}
                      onClick={() => {
                        setNotice(undefined)
                        setFormError(undefined)
                        setEditor({ mode: 'edit', audio })
                      }}
                      title="Edit"
                      className={iconOnly('text-muted hover:text-heading')}
                    >
                      <Pencil size={20} aria-hidden="true" />
                    </button>
                    <button type="button" aria-label={`Delete ${audio.name}`} onClick={() => setConfirming(audio.id)} title="Delete" className={iconOnly('text-error-text hover:text-error')}>
                      <Trash2 size={20} aria-hidden="true" />
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
