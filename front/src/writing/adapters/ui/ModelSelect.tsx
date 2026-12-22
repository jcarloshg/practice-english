import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Skeleton } from '@/components/ui/skeleton'
import { useId } from 'react'
import { Message } from '../../../audio-practice/adapters/ui/Message'
import { messages } from './messages'

/**
 * Which model writes the sentences and scores the answers. A quiet field, never the primary action (CP-023).
 * `models` is undefined until the list arrives. Presentational only (UX-090).
 */
export function ModelSelect({
  models,
  value,
  onChange,
  error,
  onRetry,
  disabled = false,
}: {
  models?: string[]
  value?: string
  onChange: (model: string) => void
  /** Why the list could not be loaded. */
  error?: string
  onRetry: () => void
  disabled?: boolean
}) {
  const id = useId()

  if (error && !models)
    return (
      <div className="flex flex-col items-start gap-2">
        <Message text={error} />
        <Button type="button" variant="outline" onClick={onRetry}>
          {messages.reloadModels}
        </Button>
      </div>
    )
  if (models?.length === 0)
    return (
      <div className="flex flex-col items-start gap-2">
        <Message tone="info" text={messages.noModels} />
        <Button type="button" variant="outline" onClick={onRetry}>
          {messages.reloadModels}
        </Button>
      </div>
    )

  return (
    <div className="flex flex-col items-start gap-2">
      <Label htmlFor={id}>{messages.modelSelectLabel}</Label>
      {models ? (
        <NativeSelect
          id={id}
          value={value}
          disabled={disabled}
          aria-describedby={`${id}-hint`}
          onChange={(event) => onChange(event.target.value)}
          className="min-h-11 min-w-56"
        >
          {models.map((model) => (
            <NativeSelectOption key={model} value={model}>
              {model}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      ) : (
        <div role="status" aria-label={messages.loadingModels}>
          <Skeleton className="h-11 w-56" />
        </div>
      )}
      <p id={`${id}-hint`} className="text-sm text-muted-foreground">
        {messages.modelSelectHint}
      </p>
    </div>
  )
}
