import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import { useMemo, useState, type ReactNode } from 'react'
import { splitScript } from '../../domain/script'
import type { RegisterWordClickUseCase } from '../../ports/inbound/use-cases'
import { Card } from './Card'
import { Message } from './Message'

interface Props {
  audioId: string
  script: string
  registerWordClick: RegisterWordClickUseCase
  /** Shown above the text, in the same card (the waveform). */
  children?: ReactNode
  /** Controls shown at the bottom of the card, after the script (previous, play/pause, next). */
  footer?: ReactNode
  /** Shown at the end of the card title row (the practice status). */
  action?: ReactNode
}

/** Shows the script with every word as a button; a click counts it as a hard word. */
export function ScriptView({ audioId, script, registerWordClick, children, footer, action }: Props) {
  const tokens = useMemo(() => splitScript(script), [script])
  const [error, setError] = useState<string>()
  const [saved, setSaved] = useState<string>()
  const [blurred, setBlurred] = useState(false)

  async function click(text: string) {
    setError(undefined)
    const result = await registerWordClick.execute(audioId, text)
    if (result.ok) {
      const count = result.value
      setSaved(`Saved "${text}" as a hard word (${count} ${count === 1 ? 'click' : 'clicks'}).`)
    } else {
      setSaved(undefined)
      setError(result.error.message)
    }
  }

  if (tokens.length === 0)
    return (
      <Card id="script" title="Read along" emphasis action={action}>
        {children}
        <Message tone="info" text="This audio has no script." />
        {footer}
      </Card>
    )

  return (
    <Card
      id="script"
      title="Read along"
      emphasis
      action={action}
    >
      {children && <div className="flex flex-col gap-2 border-b border-border pb-6">{children}</div>}
      <div className="flex flex-col gap-2">
      <p className="text-sm text-muted-foreground">{blurred ? 'Turn off the blur to click words.' : 'Click a word you could not understand.'}</p>
      <p id="script-text" data-testid="script-text" className={`max-w-2xl text-2xl leading-[3rem] text-foreground ${blurred ? 'blur-sm select-none' : ''}`}>
        {tokens.map((token, index) =>
          token.kind === 'word' ? (
            <Button
              key={index}
              type="button"
              variant="ghost"
              disabled={blurred}
              onClick={() => void click(token.text)}
              className="h-auto min-h-10 min-w-10 cursor-pointer rounded-lg px-1 py-0 align-baseline text-2xl leading-[3rem] font-normal text-foreground underline decoration-border decoration-2 underline-offset-4 enabled:hover:bg-muted enabled:hover:text-foreground enabled:hover:decoration-muted-foreground enabled:active:bg-muted disabled:cursor-not-allowed disabled:opacity-100"
            >
              {token.text}
            </Button>
          ) : (
            <span key={index}>{token.text}</span>
          ),
        )}
      </p>
      <p role="status" className="min-h-6 text-sm text-muted-foreground">
        {saved && <><span aria-hidden="true">&#10003; </span>{saved}</>}
      </p>
      {error && <Message text={error} />}
      </div>
      <div className="flex flex-col gap-4">
        <Label className="cursor-pointer gap-3 self-start font-semibold">
          <Switch checked={blurred} onCheckedChange={setBlurred} aria-controls="script-text" aria-label="Blur script" />
          <span aria-hidden="true">{blurred ? 'Script blurred' : 'Script clear'}</span>
        </Label>
      </div>
      {footer}
    </Card>
  )
}
