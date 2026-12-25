/*
  The practice set under a stop's last page (docs/languages/PLAN.md §10; research:
  docs/redesign/polish/research/languages-practice.md): four programs to write,
  any of them, in any order. One is open at a time, and its editor loads only
  then. The rows are shadcn/ui's Accordion (MIT, components/sc/accordion.tsx);
  the task, the tests and the replies are the lesson's own Make.
*/
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/sc/accordion'
import { Icon } from '@/components/icon/Icon'
import { Check } from '@/components/icon/lucide'
import { ErrorRow } from '@/components/page/ErrorRow'
import { Inline } from '../../../md'
import { isDone, qKey, useProgress } from '../../../progress'
import { MakeTask } from '../../../ui/pl/MakeBlock'
import { PackProvider, useAnswered, useTopicPack } from '../../../ui/pl/packs'
import { usePlLang } from '../langs'
import { findPlTopic, isPlTopic } from '../registry'
import { topicBase } from '../../courses'
import { loadPractice, loadPracticePack, loadPracticeSolutions, practiceLangs } from './load'
import { PRACTICE_ANCHOR, PRACTICE_PAGE, type PracticePack, type PracticeProblem, type PracticeSet as Set4 } from './shape'
import './practice.css'

export function PracticeSet({ topic }: { topic: string }) {
  const langs = practiceLangs(topic)
  const chosen = usePlLang()
  const lang = langs.includes(chosen) ? chosen : langs[0]
  const [set, setSet] = useState<Set4 | null>(null)
  // The language on screen stays until the next one has arrived.
  const [pack, setPack] = useState<PracticePack | null>(null)
  const [failed, setFailed] = useState(false)
  const [tries, setTries] = useState(0)
  useEffect(() => {
    let live = true
    Promise.all([loadPractice(topic), loadPracticePack(topic, lang)]).then(
      ([s, p]) => {
        if (!live) return
        setSet(s)
        setPack(p)
        setFailed(false)
      },
      () => live && setFailed(true),
    )
    return () => {
      live = false
    }
  }, [topic, lang, tries])

  // "Practice set" in the list of pages leads here, and the lesson above arrives first.
  const { hash } = useLocation()
  const box = useRef<HTMLElement>(null)
  const ready = !!set && !!pack
  useEffect(() => {
    if (ready && hash === `#${PRACTICE_ANCHOR}`) box.current?.scrollIntoView({ block: 'start' })
  }, [ready, hash])

  const { items } = useProgress()
  const done = set?.problems.map((p) => isDone(items[qKey(`${topic}/${p.id}`)])) ?? []
  const solved = done.filter(Boolean).length
  return (
    <section ref={box} id={PRACTICE_ANCHOR} className="ps" aria-labelledby="ps-h">
      <div className="ps-head">
        <h2 id="ps-h" className="ps-h">Practice set</h2>
        <p className="ps-fact">{!set ? 'Four programs to write' : solved === set.problems.length ? 'All four solved' : solved ? `${solved} of ${set.problems.length} solved` : 'Four programs to write. Start with any.'}</p>
      </div>
      {failed ? (
        <ErrorRow message="Couldn't load the practice set." onRetry={() => setTries((n) => n + 1)} />
      ) : !set || !pack ? (
        <div className="ps-box ps-wait" role="status" aria-busy="true" aria-label="Loading the practice set" />
      ) : (
        <PackProvider topic={topic} page={PRACTICE_PAGE}>
          <Problems key={pack.lang} set={set} pack={pack} done={done} />
        </PackProvider>
      )}
    </section>
  )
}

function Problems({ set, pack, done }: { set: Set4; pack: PracticePack; done: boolean[] }) {
  const [open, setOpen] = useState<string[]>([])
  return (
    <>
      <Seen on={open.length > 0} all={done.every(Boolean)} />
      <Accordion className="ps-box" value={open} onValueChange={(v) => setOpen(v as string[])}>
        {set.problems.map((p, i) => (
          <AccordionItem key={p.id} value={p.id} className="ps-item">
            <AccordionTrigger className="ps-row">
              <span className="ps-n" data-done={done[i] || undefined} aria-hidden="true">
                {done[i] ? <Icon icon={Check} size={16} /> : i + 1}
              </span>
              <span className="ps-title">
                {p.title}
                {done[i] && <span className="sr-only">, solved</span>}
              </span>
              <span className="ps-kind">{kindOf(p)}</span>
            </AccordionTrigger>
            <AccordionContent className="ps-body">
              <MakeTask bare b={p} m={pack.tasks[p.id]} lang={pack.lang} topic={set.topic} solutions={() => loadPracticeSolutions(set.topic, pack.lang)} />
              {done[i] && p.after && (
                <dl className="ps-after">
                  <div>
                    <dt>The idea to keep</dt>
                    <dd><Inline text={p.after.idea} /></dd>
                  </div>
                  <div>
                    <dt>Where it is used</dt>
                    <dd><Inline text={p.after.use} /></dd>
                  </div>
                </dl>
              )}
              {p.stop && isPlTopic(p.stop) && (
                <p className="plb-quiet ps-back">
                  Not sure any more? <Link to={topicBase(p.stop)}>{stopName(p.stop)}</Link>
                </p>
              )}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </>
  )
}

const stopName = (id: string) => findPlTopic(id)?.title ?? id
const kindOf = (p: PracticeProblem) => (p.kind === 'hard' ? 'Hard' : p.kind === 'mix' ? (p.stop ? `With ${stopName(p.stop)}` : 'Mixed') : 'Like the lesson')

/** For lesson health: a set begun, and later all of it solved. Programs report their own tries. */
function Seen({ on, all }: { on: boolean; all: boolean }) {
  const ready = !!useTopicPack()?.pack
  const answered = useAnswered()
  const send = useRef(answered)
  useEffect(() => {
    send.current = answered
  })
  const begun = useRef(false)
  useEffect(() => {
    if (!on || !ready) return
    if (!begun.current) send.current('page', PRACTICE_PAGE, false)
    begun.current = true
    if (all) send.current('page', PRACTICE_PAGE, true)
  }, [on, all, ready])
  return null
}
