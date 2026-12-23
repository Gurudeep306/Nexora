/*
  Build it: one program that grows in four steps. The run of the finished
  program stands on top, and what each step adds to it lights up as the step
  passes. The steps are Origin UI's vertical stepper (comp-529, coss.com, MIT)
  as the course home draws it (pages/learn-ink/languages/PathLine.tsx).
*/
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/sc/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/sc/collapsible'
import { Icon } from '@/components/icon/Icon'
import { Check, ChevronRight } from '@/components/icon/lucide'
import { ErrorRow } from '@/components/page/ErrorRow'
import { PageWait } from '@/components/page/Loading'
import { isDone, useProgress } from '../../../progress'
import { MakeTask } from '../../../ui/pl/MakeBlock'
import { plInfo, type PlLang } from '../langs'
import { loadCheckSolutions } from './load'
import { keep, readKept } from './progress'
import { itemOf, topicOf, type Checkpoint, type CheckPack, type RunLine } from './shape'

const passedKey = (stage: string, step: string, lang: PlLang) => `nexora:pl:built:${stage}/${step}/${lang}`

export function BuildIt({ c, pack }: { c: Checkpoint; pack: CheckPack }) {
  const { items } = useProgress()
  const done = c.steps.map((s) => isDone(items[itemOf(c.stage, s.id)]))
  const next = done.indexOf(false)
  /** The step on screen: the reader's choice, else the first one not built. */
  const [open, setOpen] = useState<number | null>(next < 0 ? null : next)
  const heads = useRef<(HTMLButtonElement | null)[]>([])
  const go = (i: number) => {
    setOpen(i)
    heads.current[i]?.focus()
    heads.current[i]?.scrollIntoView({ block: 'start' })
  }
  return (
    <>
      <RunFigure run={c.run} use={c.use} done={done} now={open} />
      <ol className="ck-steps">
        {c.steps.map((s, i) => (
          <li key={s.id} className="ck-step" data-state={done[i] ? 'done' : i === next ? 'current' : 'none'}>
            <Collapsible open={open === i} onOpenChange={(o) => setOpen(o ? i : null)}>
              <h2 className="ck-step-h">
                <CollapsibleTrigger ref={(el: HTMLButtonElement | null) => { heads.current[i] = el }} className="ck-step-btn">
                  <span className="ck-node" aria-hidden="true">{done[i] ? <Icon icon={Check} size={16} /> : i + 1}</span>
                  <span className="ck-step-title">
                    <span className="sr-only">Step {i + 1}: </span>
                    {s.title}
                  </span>
                  <span className="ck-step-state">{done[i] ? 'Built' : i === next ? 'Next' : ''}</span>
                  <Icon icon={ChevronRight} size={16} className="ck-chev" />
                </CollapsibleTrigger>
              </h2>
              <CollapsibleContent className="ck-step-panel">
                <div className="ck-step-body">
                  <Step c={c} pack={pack} n={i} />
                  {done[i] && (
                    <p className="ck-after">
                      {i + 1 < c.steps.length ? (
                        <Button size="sm" variant="secondary" onClick={() => go(i + 1)}>
                          Go to step {i + 2}
                        </Button>
                      ) : (
                        <Button size="sm" variant="secondary" nativeButton={false} render={<Link to="?part=prove" />}>
                          Now prove it
                        </Button>
                      )}
                    </p>
                  )}
                </div>
              </CollapsibleContent>
            </Collapsible>
          </li>
        ))}
      </ol>
    </>
  )
}

/** One step's editor. It opens with the reader's own program from the step before, or a finished one if they skipped it. */
function Step({ c, pack, n }: { c: Checkpoint; pack: CheckPack; n: number }) {
  const { lang } = pack
  const step = c.steps[n]
  const before = c.steps[n - 1]
  const [start, setStart] = useState<{ code: string; own: boolean } | null>(() => {
    if (!before) return { code: pack.starter, own: true }
    const mine = readKept<string | null>(passedKey(c.stage, before.id, lang), null)
    return mine === null ? null : { code: mine, own: true }
  })
  const [failed, setFailed] = useState(false)
  const [tries, setTries] = useState(0)
  useEffect(() => {
    if (start || !before) return
    let live = true
    loadCheckSolutions(c.stage, lang).then(
      (s) => live && setStart({ code: s[before.id], own: false }),
      () => live && setFailed(true),
    )
    return () => {
      live = false
    }
  }, [start, before, c.stage, lang, tries])
  if (!start)
    return failed ? (
      <ErrorRow
        message="Couldn't load the program to start from."
        onRetry={() => {
          setFailed(false)
          setTries((t) => t + 1)
        }}
      />
    ) : (
      <PageWait label="Loading the step" />
    )
  return (
    <>
      {!start.own && <p className="plb-quiet">You start from a finished step {n}, in {plInfo(lang).label}.</p>}
      <MakeTask
        bare
        b={step}
        m={{ starter: start.code, idiom: pack.idioms[step.id] }}
        lang={lang}
        topic={topicOf(c.stage)}
        solutions={() => loadCheckSolutions(c.stage, lang)}
        onPass={(code) => keep(passedKey(c.stage, step.id, lang), code)}
      />
    </>
  )
}

/** The finished program in a terminal: what is typed, what is printed, and which steps print it. */
function RunFigure({ run, use, done, now }: { run: RunLine[]; use: string; done: boolean[]; now: number | null }) {
  const state = (step: number) => (done[step - 1] ? 'done' : now === step - 1 ? 'now' : 'later')
  return (
    <figure className="ck-run">
      <figcaption className="ck-run-cap">{use}</figcaption>
      <div className="ck-term" tabIndex={0} role="group" aria-label="A run of the finished program">
        {run.map((l, i) =>
          'in' in l ? (
            <div key={i} className="ck-line" data-in="">
              <span className="ck-by">you type</span>
              <kbd>{l.in}</kbd>
            </div>
          ) : (
            <div key={i} className="ck-line">
              <span className="ck-by">{`step ${l.out.map(([, step]) => step).join(', ')}`}</span>
              <samp>
                {l.out.map(([text, step], k) => (
                  <span key={k} data-state={state(step)}>
                    {text}
                  </span>
                ))}
              </samp>
            </div>
          ),
        )}
      </div>
    </figure>
  )
}
