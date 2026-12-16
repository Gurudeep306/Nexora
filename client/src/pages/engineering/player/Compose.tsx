/*
  "Send your own" (lesson 02-02; docs/engineering/modules/02.md): under the
  stage, the request the browser sent, line by line, in a box the learner may
  edit. Send hands the text to the Browser model's `raw` action, which sends
  it exactly as written (nothing added), so the stage above plays again with
  the new exchange and the message view shows the server's answer. A typed
  line break is a bare LF, which HTTP/1.1 servers accept (RFC 9112 §2.2).
  The content's length is counted live in bytes, the unit Content-Length
  uses.
*/
import { useId } from 'react'
import { RotateCcw, Send } from '@/engineering/adapters/icons'
import { Button } from '@/components/sc/button'
import { Textarea } from '@/components/sc/textarea'
import type { Translator } from '@/engineering/i18n/t'
import { byteLength, contentOf } from '@/engineering/views/message/message'
import '@/engineering/roles/roles.css'

export function Compose({ t, host, text, initial, sent, onChange, onSend }: { t: Translator; host: string; text: string; initial: string; sent: number; onChange: (text: string) => void; onSend: (text: string) => void }) {
  const id = useId()
  const bytes = byteLength(contentOf(text))
  return (
    <section className="rl-panel" aria-labelledby={`${id}-h`}>
      <h3 id={`${id}-h`} className="rl-h">
        {t('eng.ui.compose.title')}
      </h3>
      <p className="rl-say">{t('eng.ui.compose.hint', { host })}</p>
      <label className="rl-field" htmlFor={`${id}-text`}>
        <span>{t('eng.ui.compose.label')}</span>
        <Textarea id={`${id}-text`} className="rl-body rl-compose" rows={8} value={text} onChange={(e) => onChange(e.currentTarget.value)} spellCheck={false} autoCapitalize="off" autoCorrect="off" />
      </label>
      <p className="rl-say" aria-live="polite">
        {t('eng.ui.compose.bytes', { n: bytes })}
      </p>
      <div className="rl-actions">
        <Button className="el-touch" onClick={() => onSend(text)}>
          <Send className="size-4" aria-hidden="true" />
          {t('eng.ui.compose.send', { host })}
        </Button>
        <Button variant="ghost" className="el-touch" disabled={text === initial} onClick={() => onChange(initial)}>
          <RotateCcw className="size-4" aria-hidden="true" />
          {t('eng.ui.compose.reset')}
        </Button>
      </div>
      {sent > 0 && (
        <p className="rl-say" role="status">
          {t('eng.ui.compose.sent', { n: sent })}
        </p>
      )}
    </section>
  )
}
