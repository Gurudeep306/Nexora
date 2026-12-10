/*
  The gallery's "Be the system" section (P40, docs/engineering/phases/
  P40-be-the-system.md): the learner plays the server (the real Browser model
  asks and waits for each answer), the balancer or the DNS server (sim), and
  the database's scheduler (two sessions' statements, run in the learner's
  order). Every answer is a recorded action, so each panel plays again from
  its record exactly as the lesson player does.
*/
import { useEffect, useMemo, useState } from 'react'
import { translator } from '@/engineering/i18n'
import { Stage } from '@/engineering/views/Stage'
import { ServerRole } from '@/engineering/roles/ServerRole'
import { SystemRole } from '@/engineering/roles/SystemRole'
import { DatabaseRole } from '@/engineering/roles/DatabaseRole'
import { playStory, type StoryRecord, type StoryRun } from '@/engineering/views/time/story'
import { Sandbox } from '@/engineering/engines/sandbox/engine'
import { BROWSER_VERSION, type BrowserAction } from '@/engineering/engines/browser/core/browser'
import type { Design } from '@/engineering/engines/sim/core/sim'

/** The browser's moves, one at a time as the learner goes on: open the cart, then load it again. */
const MOVES: BrowserAction[] = [
  { type: 'navigate', url: 'https://shop.example/cart' },
  { type: 'reload' },
]

const record = (actions: BrowserAction[]): StoryRecord => ({
  engine: 'browser',
  engineVersion: BROWSER_VERSION,
  seed: 1,
  inputs: { files: {}, entry: 'server.js', host: 'shop.example', played: true },
  knobs: {},
  actions,
})

/** Be the server: the stage above, the answer panel (or the browser's next move) below. */
export function ServerPlay({ label, lang, layout }: { label: string; lang: string; layout?: 'wide' | 'phone' }) {
  const t = translator(lang)
  const [more, setMore] = useState<BrowserAction[]>([])
  const [run, setRun] = useState<{ n: number; run: StoryRun } | null>(null)
  useEffect(() => {
    let live = true
    void playStory(record([MOVES[0], ...more]), { sandbox: (o) => Sandbox.app(o) }).then((r) => {
      if (live) setRun({ n: more.length, run: r })
    })
    return () => {
      live = false
    }
  }, [more])
  if (!run || run.n !== more.length)
    return (
      <p className="rl-say" role="status" aria-busy="true">
        {t('eng.ui.stage.playing')}
      </p>
    )
  const moved = more.filter((a) => a.type !== 'respond').length
  return (
    <>
      <Stage key={more.length} label={label} events={run.run.events} steps={run.run.steps} views={['browser', 'wire']} provenance="Live" lang={lang} files={run.run.files} layout={layout} initialStep={Math.max(0, run.run.steps.length - 1)} />
      <ServerRole t={t} asking={run.run.asking ?? null} answered={more.length - moved} next={MOVES[1 + moved] ?? null} onAct={(a) => setMore((m) => [...m, a])} />
    </>
  )
}

/** Two servers behind a balancer, found through DNS; a request every 100 ms, each taking 150 ms. */
const ROLE_DESIGN: Design = {
  parts: [
    { id: 'users', kind: 'client', target: 'lb', dns: 'dns', load: { type: 'interval', intervalUs: 100_000 } },
    { id: 'dns', kind: 'dns', lookupUs: { const: 5_000 }, ttlUs: 1_000_000 },
    { id: 'lb', kind: 'lb', targets: ['a', 'b'], policy: 'round-robin' },
    { id: 'a', kind: 'server', workers: 1, serviceUs: { const: 150_000 } },
    { id: 'b', kind: 'server', workers: 1, serviceUs: { const: 150_000 } },
  ],
} as Design

const LB = ['lb']
const DNS = ['dns']

export function BalancerPlay({ lang }: { lang: string }) {
  return <SystemRole t={translator(lang)} design={ROLE_DESIGN} played={LB} until={1_000_000} />
}

export function DnsPlay({ lang }: { lang: string }) {
  return <SystemRole t={translator(lang)} design={ROLE_DESIGN} played={DNS} until={2_000_000} />
}

const SEATS_SETUP = 'CREATE TABLE seats (id INT PRIMARY KEY, left_ INT); INSERT INTO seats VALUES (1, 1);'

/** Two people buy the last seat; the learner decides whose statement runs next. */
export function SchedulerPlay({ lang }: { lang: string }) {
  const sessions = useMemo(
    () => ({
      1: ['BEGIN', 'UPDATE seats SET left_ = left_ - 1 WHERE id = 1', 'COMMIT'],
      2: ['BEGIN', 'UPDATE seats SET left_ = left_ - 1 WHERE id = 1', 'COMMIT'],
    }),
    [],
  )
  return <DatabaseRole t={translator(lang)} setup={SEATS_SETUP} sessions={sessions} />
}
