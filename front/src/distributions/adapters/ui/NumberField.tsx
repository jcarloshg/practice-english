import { TriangleAlert } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

/** A labelled number input. Its hint turns into the error message when the value is not valid. */
export function NumberField({ id, label, value, onChange, valid, hint, error, decimal = false }: { id: string; label: string; value: string; onChange: (text: string) => void; valid: boolean; hint: string; error: string; decimal?: boolean }) {
  return (
    <div className="flex w-full max-w-72 flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} type="number" inputMode={decimal ? 'decimal' : 'numeric'} step={decimal ? 'any' : 1} className="h-11" value={value} aria-invalid={!valid} aria-describedby={`${id}-hint`} onChange={(event) => onChange(event.target.value)} />
      <span id={`${id}-hint`} role={valid ? undefined : 'alert'} className={`flex items-start gap-1 text-sm ${valid ? 'text-muted-foreground' : 'text-destructive'}`}>
        {!valid && <TriangleAlert size={16} aria-hidden="true" className="mt-0.5 shrink-0" />}
        {valid ? hint : error}
      </span>
    </div>
  )
}
