import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { PARTS_OF_SPEECH, type PartKey } from '../../domain/parts-of-speech'
import { messages } from './messages'

/**
 * The picker. Task: the learner confirms which parts of speech to practice and continues. One labelled group of
 * checkboxes (form pattern) and the one primary action, Continue (CP-023, CP-055). Presentational only (UX-090).
 */
export function PartsPicker({
  selected,
  onChange,
  onContinue,
  pending,
  retry = false,
}: {
  selected: readonly PartKey[]
  onChange: (selected: PartKey[]) => void
  onContinue: () => void
  pending: boolean
  /** True after a failure: the primary action reads "Try again". */
  retry?: boolean
}) {
  const none = selected.length === 0

  function toggle(key: PartKey, checked: boolean) {
    onChange(PARTS_OF_SPEECH.filter((part) => (part.key === key ? checked : selected.includes(part.key))).map((part) => part.key))
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        if (!pending && !none) onContinue()
      }}
      className="flex flex-col gap-4"
    >
      <fieldset className="flex flex-col gap-2" disabled={pending}>
        <legend className="mb-2 flex flex-col gap-1">
          <span className="text-xl leading-snug font-bold text-foreground">{messages.partsPickerTitle}</span>
          <span className="text-muted-foreground">{messages.partsPickerHint}</span>
        </legend>
        <ul className="flex flex-col gap-2">
          {PARTS_OF_SPEECH.map((part) => (
            <li key={part.key}>
              <label className="flex min-h-12 cursor-pointer items-start gap-4 rounded-xl border bg-card p-4 text-card-foreground has-[:checked]:bg-accent">
                <Checkbox
                  checked={selected.includes(part.key)}
                  onCheckedChange={(value) => toggle(part.key, value === true)}
                  disabled={pending}
                  aria-describedby={`${part.key}-detail`}
                  className="mt-1 size-5"
                />
                <span className="flex flex-col gap-1">
                  <span className="font-semibold break-words text-foreground">{part.name}</span>
                  <span id={`${part.key}-detail`} className="text-sm break-words text-muted-foreground">
                    {part.analogy}. {messages.partsRole(part.role)}
                  </span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
      <p role="status" className="text-sm text-muted-foreground">
        {none ? messages.partsNoneSelected : messages.partsSelected(selected.length)}
      </p>
      <div>
        <Button type="submit" disabled={pending || none}>
          {pending ? messages.working : retry ? messages.tryAgain : messages.partsContinue}
        </Button>
      </div>
    </form>
  )
}
