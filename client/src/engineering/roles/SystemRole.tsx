/*
  Be the balancer, be the DNS server: the question the played part is asked
  (where this request goes; how long this answer may be kept), the learner's
  options, "Let it decide" for the rest of the run, and, when the run ends,
  its report (requests served, the slowest 5%, what each server did). The
  model is system.ts; the run is sim's, so the numbers are measured, never
  written by hand.
*/
import { useEffect, useState } from '../adapters/react.ts'
import { Button } from '@/components/sc/button'
import type { Translator } from '../i18n/t.ts'
import type { EngineEvent } from '../contracts.ts'
import type { Design, Report } from '../engines/sim/core/sim.ts'
import { playSystem, secondsToUs, TTL_CHOICES, type SystemRole as Role } from './system.ts'
import './roles.css'

const ms = (us: number) => Math.round(us / 100) / 10

export function SystemRole({ t, design, played, until, onEvents }: { t: Translator; design: Design; played: string[]; until: number; onEvents?: (e: readonly EngineEvent[]) => void }) {
  const [role, setRole] = useState<Role | null>(null)
  const [tick, setTick] = useState(0)
  const [round, setRound] = useState(0)
  useEffect(() => {
    let live = true
    void playSystem({ design, played, until }).then((r) => {
      if (live) setRole(r)
    })
    return () => {
      live = false
    }
  }, [design, played, until, round])
  useEffect(() => {
    if (role) onEvents?.(role.events())
  }, [role, tick, onEvents])
  if (!role)
    return (
      <p className="rl-say" role="status">
        {t('eng.ui.stage.playing')}
      </p>
    )
  const act = async (p: Promise<unknown>) => {
    await p
    setTick((n) => n + 1)
  }
  const q = role.asking()
  const events = role.events()
  const choices = events.filter((e) => e.kind === 'sim.choice').length
  if (q)
    return (
      <section className="rl-panel" aria-live="polite" data-tick={tick}>
        <p className="rl-say">{t(`eng.event.sim.ask`, { ...q, n: choices + 1 })}</p>
        <div className="rl-choices" role="group" aria-label={t('eng.ui.role.system.options')}>
          {q.role === 'lb'
            ? q.targets.map((x) => (
                <Button key={x.id} variant="secondary" className="el-touch" onClick={() => act(role.choose({ target: x.id }))}>
                  {x.id}
                  <span className="rl-choice-n">{t('eng.ui.role.system.in-flight', { n: x.inFlight })}</span>
                </Button>
              ))
            : TTL_CHOICES.map((s) => (
                <Button key={s} variant="secondary" className="el-touch" onClick={() => act(role.choose({ ttlUs: secondsToUs(s) }))}>
                  {t('eng.ui.role.system.ttl', { s })}
                </Button>
              ))}
          <Button variant="ghost" className="el-touch" onClick={() => act(role.auto())}>
            {t('eng.ui.role.system.auto')}
          </Button>
        </div>
        <p className="rl-choice-n">{t('eng.ui.role.system.count', { n: choices })}</p>
      </section>
    )
  const report = [...events].reverse().find((e) => e.kind === 'sim.report')?.data as unknown as Report | undefined
  if (!report) return null
  return (
    <section className="rl-panel" aria-live="polite">
      <p className="rl-say">{t('eng.ui.role.system.done', { n: choices })}</p>
      <dl className="rl-report">
        <div className="rl-stat">
          <dt>{t('eng.ui.role.system.served')}</dt>
          <dd>{t('eng.ui.role.system.of', { ok: report.ok, n: report.requests })}</dd>
        </div>
        <div className="rl-stat">
          <dt>{t('eng.ui.role.system.p95')}</dt>
          <dd>{t('eng.ui.role.system.ms', { ms: ms(report.latencyUs.p95) })}</dd>
        </div>
        {Object.entries(report.parts)
          .filter(([id]) => design.parts.find((p) => p.id === id)?.kind === 'server')
          .map(([id, p]) => (
            <div key={id} className="rl-stat">
              <dt>{id}</dt>
              <dd>{t('eng.ui.role.system.part', { served: p.served, wait: ms(p.waitUs.p95) })}</dd>
            </div>
          ))}
        {played.some((id) => design.parts.find((p) => p.id === id)?.kind === 'dns') && (
          <div className="rl-stat">
            <dt>{t('eng.ui.role.system.lookups')}</dt>
            <dd>{report.parts[played.find((id) => design.parts.find((p) => p.id === id)?.kind === 'dns')!]?.served ?? 0}</dd>
          </div>
        )}
      </dl>
      <Button variant="ghost" className="el-touch rl-send" onClick={() => {
          setRole(null)
          setRound((n) => n + 1)
        }}>
        {t('eng.ui.role.again')}
      </Button>
    </section>
  )
}
