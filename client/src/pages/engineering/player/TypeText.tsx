/*
  "Type your own" (lesson 15-02; docs/engineering/modules/15.md): under a
  machine scene's stage, a box for the learner's own word. "Write it" puts
  the word in place of the scene's text (lesson/scene.ts, typedScene), so the
  stage plays again and the Bytes view shows each character's number and
  bytes. The count under the box is worked out with the same UTF-8 the
  machine uses (RFC 3629), so it always agrees with the stage.
*/
import { useId, type FormEvent } from 'react'
import { CornerDownLeft, RotateCcw } from '@/engineering/adapters/icons'
import { Button } from '@/components/sc/button'
import { Input } from '@/components/sc/input'
import type { Translator } from '@/engineering/i18n/t'
import { utf8 } from '@/engineering/engines/machine/core/engine'
import { CELLS } from '@/engineering/engines/machine/core/machine'
import { TYPED_MAX } from '@/engineering/lesson/scene'
import '@/engineering/roles/roles.css'

export function TypeText({ t, text, written, onChange, onWrite, onReset }: { t: Translator; text: string; written: boolean; onChange: (text: string) => void; onWrite: (text: string) => void; onReset: () => void }) {
  const id = useId()
  const chars = utf8(text)
  const bytes = chars.reduce((n, c) => n + c.bytes.length, 0)
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (text.trim()) onWrite(text)
  }
  return (
    <section className="rl-panel" aria-labelledby={`${id}-h`}>
      <h3 id={`${id}-h`} className="rl-h">
        {t('eng.ui.type.title')}
      </h3>
      <p className="rl-say">{t('eng.ui.type.hint', { cells: CELLS })}</p>
      <form onSubmit={submit} className="grid gap-2">
        <label className="rl-field" htmlFor={`${id}-text`}>
          <span>{t('eng.ui.type.label')}</span>
          <Input id={`${id}-text`} value={text} maxLength={TYPED_MAX * 2} onChange={(e) => onChange(e.currentTarget.value)} spellCheck={false} autoCapitalize="off" autoCorrect="off" autoComplete="off" />
        </label>
        <p className="rl-say" aria-live="polite">
          {t('eng.ui.type.count', { chars: chars.length, bytes })}
          {bytes > CELLS ? ` ${t('eng.ui.type.too-long', { cells: CELLS })}` : ''}
        </p>
        <div className="rl-actions">
          <Button type="submit" className="el-touch" disabled={!text.trim()}>
            <CornerDownLeft className="size-4" aria-hidden="true" />
            {t('eng.ui.type.write')}
          </Button>
          <Button type="button" variant="ghost" className="el-touch" disabled={!written} onClick={onReset}>
            <RotateCcw className="size-4" aria-hidden="true" />
            {t('eng.ui.type.reset')}
          </Button>
        </div>
      </form>
    </section>
  )
}
