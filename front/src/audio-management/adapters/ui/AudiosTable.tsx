import { Pencil, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { ManagedAudio } from '../../domain/managed-audio'
import { formatDateTime } from './format-date'
import { PlayAudioButton } from './PlayAudioButton'

/** The audios as a table: play, ID, title with script preview, last updated, actions. Holds no state. */
export function AudiosTable({
  audios,
  confirmingId,
  deleting,
  onEdit,
  onAskDelete,
  onCancelDelete,
  onConfirmDelete,
}: {
  audios: ManagedAudio[]
  confirmingId?: string
  deleting: boolean
  onEdit: (audio: ManagedAudio) => void
  onAskDelete: (audio: ManagedAudio) => void
  onCancelDelete: () => void
  onConfirmDelete: (audio: ManagedAudio) => void
}) {
  return (
    <Table aria-label="Audios">
      <TableHeader>
        <TableRow>
          <TableHead className="w-16">
            <span className="sr-only">Play</span>
          </TableHead>
          <TableHead scope="col" className="w-16 text-right">
            ID
          </TableHead>
          <TableHead scope="col">Title</TableHead>
          <TableHead scope="col" className="whitespace-nowrap">
            Last updated
          </TableHead>
          <TableHead scope="col">
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {audios.map((audio) => (
          <TableRow key={audio.id} className="h-12">
            <TableCell>{audio.src && <PlayAudioButton name={audio.name} src={audio.src} />}</TableCell>
            <TableCell className="text-right tabular-nums text-muted-foreground">{audio.id}</TableCell>
            <TableCell className="max-w-64 min-w-40">
              <p className="font-semibold text-foreground">{audio.name}</p>
              <p className="truncate text-sm text-muted-foreground">{audio.script || 'No script yet'}</p>
            </TableCell>
            <TableCell className="whitespace-nowrap text-muted-foreground">
              {audio.updatedAt ? (
                <time dateTime={audio.updatedAt}>{formatDateTime(audio.updatedAt)}</time>
              ) : (
                formatDateTime(undefined)
              )}
            </TableCell>
            <TableCell>
              {confirmingId === audio.id ? (
                <div className="flex flex-wrap items-center gap-2" role="group" aria-label={`Confirm deleting ${audio.name}`}>
                  <span className="text-sm text-foreground">Delete the audio and its script?</span>
                  <Button type="button" variant="destructive" size="sm" onClick={() => onConfirmDelete(audio)} disabled={deleting}>
                    <Trash2 size={20} aria-hidden="true" /> Confirm delete
                  </Button>
                  <Button type="button" variant="outline" size="sm" onClick={onCancelDelete}>
                    Keep
                  </Button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Button type="button" variant="ghost" size="icon" aria-label={`Edit ${audio.name}`} title="Edit" onClick={() => onEdit(audio)}>
                    <Pencil size={20} aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete ${audio.name}`}
                    title="Delete"
                    onClick={() => onAskDelete(audio)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 size={20} aria-hidden="true" />
                  </Button>
                </div>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
