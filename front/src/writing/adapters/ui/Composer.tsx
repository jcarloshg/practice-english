import { CircleAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useEffect, useId, useRef, type FormEvent, type ReactNode } from 'react'


/**
 * One labelled field and the one primary action of the view (CP-023, CP-055). With no `label` it is only a button row
 * (for the phases that need no typing). The label is above the field, the error below it with an icon.
 */
export function Composer({
  label,
  hint,
  multiline = false,
  value,
  onChange,
  fieldError,
  primaryLabel,
  pending,
  pendingLabel,
  onSubmit,
  secondary,
  focusKey,
}: {
  label?: string
  hint?: string
  multiline?: boolean
  value: string
  onChange: (value: string) => void
  fieldError?: string
  primaryLabel: string
  pending: boolean
  pendingLabel: string
  onSubmit: () => void
  secondary?: ReactNode
  /** When this changes the field takes focus (after a result arrives). */
  focusKey?: unknown
}) {
  const id = useId()
  const ref = useRef<HTMLInputElement & HTMLTextAreaElement>(null)
  const first = useRef(true)

  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    ref.current?.focus()
  }, [focusKey])

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!pending) onSubmit()
  }

  const described = [hint ? `${id}-hint` : '', fieldError ? `${id}-error` : ''].filter(Boolean).join(' ') || undefined
  const common = {
    id,
    value,
    disabled: pending,
    'aria-invalid': fieldError ? true : undefined,
    'aria-describedby': described,
    onChange: (event: { target: { value: string } }) => onChange(event.target.value),
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      {label && (
        <div className="flex flex-col gap-2">
          <Label htmlFor={id}>{label}</Label>
          {multiline ? <Textarea ref={ref} rows={3} {...common} className="leading-normal" /> : <Input ref={ref} type="text" autoComplete="off" {...common} />}
          {hint && (
            <p id={`${id}-hint`} className="text-sm text-muted">
              {hint}
            </p>
          )}
          {fieldError && (
            <p id={`${id}-error`} role="alert" className="flex items-start gap-2 text-error-text">
              <CircleAlert size={20} aria-hidden="true" className="mt-0.5 shrink-0" />
              <span>{fieldError}</span>
            </p>
          )}
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={pending} aria-busy={pending}>
          {pending ? pendingLabel : primaryLabel}
        </Button>
        {secondary}
      </div>
    </form>
  )
}
