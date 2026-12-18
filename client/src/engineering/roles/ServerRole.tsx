/*
  Be the server, in a lesson step or the gallery: under the stage, either the
  answer panel for the waiting request, or the browser's next move (the
  scene's next action) for the learner to start, or "every request served".
  Each answer and each move is appended to the scene's record, so the stage
  above replays the whole role-play from its record (lesson/scene.ts).
*/
import { Play, Check } from '../adapters/icons.ts'
import { Button } from '@/components/sc/button'
import type { Translator } from '../i18n/t.ts'
import type { Asking, BrowserAction } from '../engines/browser/core/browser.ts'
import { ResponseBuilder } from './ResponseBuilder.tsx'
import './roles.css'

/** The browser's next move, in words. */
function moveText(t: Translator, a: BrowserAction): string {
  switch (a.type) {
    case 'navigate':
      return t('eng.ui.role.move.navigate', { url: a.url })
    case 'click':
      return t('eng.ui.role.move.click', { selector: a.selector })
    case 'submit':
      return t('eng.ui.role.move.submit', { selector: a.selector })
    case 'reload':
      return t('eng.ui.role.move.reload')
    default:
      return t('eng.ui.role.move.other')
  }
}

export function ServerRole({ t, asking, answered, next, onAct }: { t: Translator; asking: Asking | null; answered: number; next: BrowserAction | null; onAct: (a: BrowserAction) => void }) {
  if (asking) return <ResponseBuilder key={`${answered}:${asking.url}`} t={t} asking={asking} onSend={onAct} />
  if (next)
    return (
      <section className="rl-panel rl-next" aria-live="polite">
        <p className="rl-say">{t('eng.ui.role.server.next', { move: moveText(t, next) })}</p>
        <Button className="el-touch" onClick={() => onAct(next)}>
          <Play className="size-4" aria-hidden="true" />
          {t('eng.ui.role.server.go')}
        </Button>
      </section>
    )
  return (
    <section className="rl-panel rl-next" aria-live="polite">
      <p className="rl-say">
        <Check className="size-4 shrink-0" aria-hidden="true" />
        {t('eng.ui.role.server.done', { n: answered })}
      </p>
    </section>
  )
}
