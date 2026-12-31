import { Plus, Search } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, Skeleton } from '../../../audio-practice/adapters/ui/Card'
import { Message } from '../../../audio-practice/adapters/ui/Message'
import type { ManagedAudio } from '../../domain/managed-audio'
import { matchesQuery } from '../../domain/managed-audio'
import { errorMessage } from '../../../query/error-message'
import { useCreateAudio } from '../query/use-create-audio'
import { useDeleteAudio } from '../query/use-delete-audio'
import { useManagedAudios } from '../query/use-managed-audios'
import { useUpdateAudio } from '../query/use-update-audio'
import { AudioForm } from './AudioForm'
import { AudiosTable } from './AudiosTable'
import { Modal } from './Modal'
import { PageTitle } from '../../../layout/PageTitle'

type Editor = { mode: 'create' } | { mode: 'edit'; audio: ManagedAudio }


export function ManageAudiosPage() {
  const [query, setQuery] = useState('')
  const [editor, setEditor] = useState<Editor>()
  const [formError, setFormError] = useState<string>()
  const [confirming, setConfirming] = useState<string>()
  const [notice, setNotice] = useState<{ text: string; tone: 'info' | 'error' }>()
  const list = useManagedAudios()
  const create = useCreateAudio()
  const update = useUpdateAudio()
  const remove = useDeleteAudio()
  const saving = create.isPending || update.isPending
  const audios = list.data ?? []
  const status = list.isError ? 'error' : list.isPending ? 'loading' : 'ready'
  const loadError = list.isError ? errorMessage(list.error) : undefined

  function retry() {
    void list.refetch()
  }

  async function save(values: { title: string; script: string; file?: File }) {
    if (!editor) return
    setFormError(undefined)
    try {
      if (editor.mode === 'create' && values.file) {
        const added = await create.mutateAsync({ title: values.title, file: values.file, script: values.script })
        setNotice({ text: `Added "${added.name}".`, tone: 'info' })
      } else if (editor.mode === 'edit') {
        const saved = await update.mutateAsync({ id: editor.audio.id, script: values.script, file: values.file })
        setNotice({ text: `Saved "${saved.name}".`, tone: 'info' })
      } else return
      setEditor(undefined)
    } catch (error) {
      setFormError(errorMessage(error))
    }
  }

  async function removeAudio(audio: ManagedAudio) {
    try {
      await remove.mutateAsync(audio.id)
      setNotice({ text: `Deleted "${audio.name}".`, tone: 'info' })
    } catch (error) {
      setNotice({ text: errorMessage(error), tone: 'error' })
    }
    setConfirming(undefined)
  }

  const visible = audios.filter((audio) => matchesQuery(audio, query))

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <PageTitle path="/manage-audios">Manage audios</PageTitle>
        <Button
          type="button"
          onClick={() => {
            setNotice(undefined)
            setFormError(undefined)
            setEditor({ mode: 'create' })
          }}
        >
          <Plus size={20} aria-hidden="true" /> Add audio
        </Button>
      </div>

      <div aria-live="polite">{notice && <Message text={notice.text} tone={notice.tone} />}</div>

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
        <Label className="flex-col items-stretch">
          Search audios
          <span className="relative font-normal">
            <Search size={20} aria-hidden="true" className="absolute top-3 left-4 text-muted-foreground" />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Title, id or a word in the script"
              className="pl-12"
            />
          </span>
        </Label>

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
            <Button type="button" variant="outline" size="sm" onClick={retry}>
              Try again
            </Button>
          </div>
        )}
        {status === 'ready' && audios.length === 0 && (
          <p className="text-muted-foreground">There are no audios yet. Use “Add audio” to upload the first one.</p>
        )}
        {status === 'ready' && audios.length > 0 && visible.length === 0 && (
          <div className="flex flex-col items-start gap-3">
            <p className="text-muted-foreground">No audio matches “{query}”.</p>
            <Button type="button" variant="outline" size="sm" onClick={() => setQuery('')}>
              Clear search
            </Button>
          </div>
        )}
        {status === 'ready' && visible.length > 0 && (
          <AudiosTable
            audios={visible}
            confirmingId={confirming}
            deleting={remove.isPending}
            onEdit={(audio) => {
              setNotice(undefined)
              setFormError(undefined)
              setEditor({ mode: 'edit', audio })
            }}
            onAskDelete={(audio) => setConfirming(audio.id)}
            onCancelDelete={() => setConfirming(undefined)}
            onConfirmDelete={(audio) => void removeAudio(audio)}
          />
        )}
      </Card>
    </div>
  )
}
