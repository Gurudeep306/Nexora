/*
  Be the database's scheduler: each session's script, its next statement
  marked, and one button per session to run it. NexoraDB does the rest for
  real, so the learner sees their own order decide who waits (db.lock.wait),
  who goes on (db.lock.grant), and when a circle of waits is a deadlock. What
  the last statement did is read out in the event log's own words. The model
  is database.ts.
*/
import { useEffect, useState } from '../adapters/react.ts'
import { Play } from '../adapters/icons.ts'
import { Button } from '@/components/sc/button'
import type { Translator } from '../i18n/t.ts'
import type { EngineEvent } from '../contracts.ts'
import { playSchedule, type ScheduleRole } from './database.ts'
import './roles.css'

/** The events worth reading out after a step: waits, grants, deadlocks, errors and commits. */
const TOLD = new Set(['db.begin', 'db.lock.wait', 'db.lock.grant', 'db.deadlock', 'db.error', 'db.commit', 'db.rollback', 'db.ssi.conflict'])

export function DatabaseRole({ t, setup, sessions }: { t: Translator; setup: string; sessions: Record<number, string[]> }) {
  const [role, setRole] = useState<ScheduleRole | null>(null)
  const [last, setLast] = useState<EngineEvent[]>([])
  const [round, setRound] = useState(0)
  useEffect(() => {
    let live = true
    void playSchedule({ setup, sessions }).then((r) => {
      if (live) setRole(r)
    })
    return () => {
      live = false
    }
  }, [setup, sessions, round])
  if (!role)
    return (
      <p className="rl-say" role="status">
        {t('eng.ui.stage.playing')}
      </p>
    )
  const st = role.state()
  const ids = Object.keys(sessions).map(Number)
  const told = last.filter((e) => TOLD.has(e.kind))
  return (
    <section className="rl-panel" aria-live="polite">
      <p className="rl-say">{st.done ? t('eng.ui.role.db.done') : t('eng.ui.role.db.ask')}</p>
      <div className="rl-sessions">
        {ids.map((s) => {
          const next = role.next(s)
          const waiting = st.waiting.includes(s)
          return (
            <div key={s} className="rl-session">
              <p className="rl-h">{t('eng.ui.role.db.session', { n: s })}</p>
              <ol className="rl-script">
                {sessions[s].map((sql, i) => (
                  <li key={i} data-state={i < (st.sent[s] ?? 0) ? 'sent' : i === (st.sent[s] ?? 0) ? 'next' : 'later'}>
                    <code>{sql}</code>
                  </li>
                ))}
              </ol>
              {waiting && <p className="rl-wait">{t('eng.ui.role.db.waiting')}</p>}
              <Button
                variant="secondary"
                className="el-touch"
                disabled={next === null || waiting}
                onClick={async () => {
                  setLast(await role.step(s))
                }}
              >
                <Play className="size-4" aria-hidden="true" />
                {t('eng.ui.role.db.run', { n: s })}
              </Button>
            </div>
          )
        })}
      </div>
      {told.length > 0 && (
        <ul className="rl-log">
          {told.map((e) => (
            <li key={e.seq}>{t(`eng.event.${e.kind}`, e.data)}</li>
          ))}
        </ul>
      )}
      <Button
        variant="ghost"
        className="el-touch rl-send"
        onClick={() => {
          setRole(null)
          setLast([])
          setRound((n) => n + 1)
        }}
      >
        {t('eng.ui.role.again')}
      </Button>
    </section>
  )
}
