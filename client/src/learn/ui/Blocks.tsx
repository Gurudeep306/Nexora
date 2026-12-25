import { lazy, Suspense, useRef, type ComponentProps } from 'react'
import { Link } from 'react-router-dom'
import { Sidenote } from '@/components/reader/Sidenote'
import { OPENING_LABEL, OpeningRows, type OpeningKind } from '@/components/reader/OpeningRows'
import { useScrollSync } from '@/components/reader/useScrollSync'
import { CheckCircle2, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import './learn-ink.css'
import '../algorithms'
import { getAlgorithm } from '../engine/registry'
import { VizPlayer } from '../engine/VizPlayer'
import { Inline, Markdown } from '../md'
import { codeKey, isDone, useProgress } from '../progress'
import type { Question } from '../questions/types'
import type { Block, CalloutKind } from '../types'
import { CodeTabs } from './CodeTabs'
import { LocalQuestion } from './pl/LocalQuestion'
import { PythonBlock } from './PythonBlock'
import { InkLabBlock as LabBlock } from './InkLabBlock'
import { useAnswered, useTopicPack } from './pl/packs'
import { animationOf } from '../content/languages/pack'
import { PL_LANGS, usePlLang, type PlLang } from '../content/languages/langs'
import { AI_BOOKS } from '../content/ai/web.gen'

// Special blocks follow the site's reading design: a label and a hairline, no
// box. Notes, tips and interview asides are sidenotes (in the margin when
// there is room); the rest stay in the line of the argument.
const CALLOUT: Record<CalloutKind, { label: string; tone?: 'accent' | 'warn' | 'danger' | 'good'; side?: boolean }> = {
  note: { label: 'Note', side: true },
  tip: { label: 'Tip', tone: 'good', side: true },
  warn: { label: 'Careful', tone: 'warn' },
  pitfall: { label: 'Pitfall', tone: 'danger' },
  insight: { label: 'Why it works', tone: 'good' },
  interview: { label: 'In interviews', tone: 'accent', side: true },
}


function PracticeList({ ids, title, bank }: { ids: string[]; title?: string; bank: Map<string, Question> }) {
  const { items } = useProgress()
  const qs = ids.map((id) => bank.get(id)).filter((q): q is Question => !!q)
  const solved = qs.filter((q) => q.kind === 'code' && isDone(items[codeKey(q.slug)])).length
  // A titled list of hairline rows (03-learn IndexRow), state as a word and an icon, no card.
  return (
    <section className="lbi-practice" aria-label={title ?? 'Practice'}>
      <p className="lbi-practice-head">
        <span className="lbi-practice-title">{title ?? 'Practice'}</span>
        <span className="lbi-num">
          {solved} of {qs.length} solved
        </span>
      </p>
      <ul className="lbi-rows">
        {qs.map((q) => {
          const done = q.kind === 'code' && isDone(items[codeKey(q.slug)])
          return (
            <li key={q.id}>
              <Link to={q.kind === 'code' ? `/solve/learn/${q.slug}` : `#${q.id}`} className="lbi-row">
                <span className="lbi-row-main">
                  <span className="lbi-row-title">{q.title}</span>
                  <span className="lbi-row-sub">{q.prompt}</span>
                </span>
                <span className="lbi-row-fact">
                  {done && <CheckCircle2 className="lbi-ok" aria-hidden="true" />}
                  {done ? 'Solved · ' : ''}
                  <span className="lbi-diff">{q.difficulty}</span>
                </span>
                <ChevronRight className="lbi-chev" aria-hidden="true" />
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** Stories never look at the language they are given. */
const STORY_LANG = 'python' as const
/** A lesson figure: the animation on a figure spread, numbered, with its caption. */
function Figure({ b, syncTo, bank = EMPTY_BANK }: { b: Extract<Block, { t: 'viz' }>; syncTo?: number | null; bank?: Map<string, Question> }) {
  const algo = getAlgorithm(b.algo)
  const t = useTopicPack()
  const answered = useAnswered()
  // A story is the same picture and the same plain steps in every language, so it waits for no pack.
  const own = t && algo?.story ? { lang: STORY_LANG, code: algo.code.pseudo ?? '', words: {} } : t?.pack && t.pack.animations[b.algo] !== undefined ? { lang: t.pack.lang, ...animationOf(t.pack.animations[b.algo]) } : undefined
  if (!algo) return <p className="text-state-error">Missing animation: {b.algo}</p>
  // Pause and predict: each question stops the animation; a right answer plays on.
  const ask = b.ask
    ?.map((a) => ({ a, q: bank.get(a.q) }))
    .filter((x): x is { a: (typeof x)['a']; q: Question } => !!x.q)
    .map(({ a, q }) => ({ at: a.at, nth: a.nth, render: (resume: () => void) => <LocalQuestion q={q} titleAs="h4" onResult={(ok) => ok && resume()} /> }))
  return (
    <figure className="nr-figure">
      <figcaption className="nr-figure-label">
        <span className="nr-fig-no" />
        {algo.title}
      </figcaption>
      {t && !own ? <div className="plb-wait-viz" role="status" aria-busy="true" aria-label={`Loading: ${algo.title}`} /> : <VizPlayer key={own?.lang} algo={algo} initial={b.initial} syncTo={syncTo} ask={ask} own={own} onAnswer={t ? (ok) => answered('ask', b.algo, ok) : undefined} />}
      {b.caption && <p className="nr-figure-caption"><Inline text={b.caption} /></p>}
    </figure>
  )
}

/**
 * Scrollytelling: a figure followed by its step-by-step walkthrough. On wide
 * screens the figure stays in view while the steps scroll past, and moves to
 * the step being read; on phones, or with reduced motion, it is a figure and a
 * list, driven by the figure's own buttons.
 */
export function ScrollyFigure({ viz, steps }: { viz: Extract<Block, { t: 'viz' }>; steps: Extract<Block, { t: 'steps' }> }) {
  const ref = useRef<HTMLDivElement>(null)
  const pos = useScrollSync(ref, '.nx-steps > li')
  return (
    <div ref={ref} className="nr-scrolly">
      <div className="nr-scrolly-figure">
        <Figure b={viz} syncTo={pos} />
      </div>
      <div className="nr-scrolly-text">
        <LessonBlock b={steps} bank={EMPTY_BANK} />
      </div>
    </div>
  )
}
const EMPTY_BANK = new Map<string, Question>()
// The books a lesson may point to (checked by the tests against docs/ai-courses/sources/books.json).
const BOOKS: Record<string, { title: string; authors: string; url: string }> = AI_BOOKS
// The 2D/3D engine is large, so it loads only on pages that have a stage block.
const Stage = lazy(() => import('@/ai/stage/Stage'))

// The languages course's lesson blocks load with its lessons, not with every course's.
const PlBlockView = lazy(() => import('./pl'))
function PlBlock({ b, bank }: { b: ComponentProps<typeof PlBlockView>['b']; bank: Map<string, Question> }) {
  return (
    <Suspense
      fallback={
        <>
          {'title' in b && b.title && <h2 className="sr-only">{b.title}</h2>}
          <div className="lbi-wait" data-beat={b.t === 'start' ? 'start' : undefined} aria-busy="true" />
        </>
      }
    >
      <PlBlockView b={b} render={(x, i) => <LessonBlock key={i} b={x} bank={bank} />} />
    </Suspense>
  )
}

/** The closed "Go deeper" fold. A languages lesson draws it with the course's own blocks. */
function Deeper({ b, bank }: { b: Extract<Block, { t: 'deeper' }>; bank: Map<string, Question> }) {
  if (useTopicPack()) return <PlBlock b={b} bank={bank} />
  return (
    <details className="nr-deeper">
      <summary>
        <span className="nx-aside-label">Go deeper</span>
        <span className="nr-deeper-title">{b.title}</span>
        <ChevronRight className="nr-deeper-chev" aria-hidden="true" />
      </summary>
      <div className="nr-deeper-body">
        {b.blocks.map((x, i) => (
          <LessonBlock key={i} b={x} bank={bank} />
        ))}
      </div>
    </details>
  )
}

/** One of the blocks that open a lesson (docs/teaching/FLOW.md). */
function Opening({ kind, title, rows }: { kind: OpeningKind; title?: string; rows: { label: string; md: string }[] }) {
  const label = title ?? OPENING_LABEL[kind]
  return (
    <section className="op-card" aria-label={label}>
      <span className="nx-aside-label">{label}</span>
      <OpeningRows kind={kind} rows={rows.map((r) => ({ label: r.label, text: <Inline text={r.md} /> }))} />
    </section>
  )
}

/** Renders one lesson block. */
export function LessonBlock({ b, bank }: { b: Block; bank: Map<string, Question> }) {
  switch (b.t) {
    case 'md':
      return <Markdown md={b.md} />
    case 'viz':
      return <Figure b={b} bank={bank} />
    case 'idea':
      return (
        <section className="nr-idea" aria-label="Key idea">
          <span className="nx-aside-label">Key idea</span>
          <p className="nr-idea-main">
            <Inline text={b.md} />
          </p>
          {b.points && b.points.length > 0 && (
            <ul className="nr-idea-points">
              {b.points.map((p, i) => (
                <li key={i}>
                  <Inline text={p} />
                </li>
              ))}
            </ul>
          )}
        </section>
      )
    case 'why':
      return (
        <Opening
          kind="why"
          title={b.title}
          rows={[
            { label: 'The problem', md: b.problem },
            { label: 'The obvious way', md: b.first },
            { label: 'Where it hurts', md: b.hurts },
            { label: 'The idea', md: b.idea },
          ]}
        />
      )
    case 'terms':
      return <Opening kind="terms" rows={b.items.map((x) => ({ label: x.term, md: x.md }))} />
    case 'world':
      return <Opening kind="world" rows={b.items.map((x) => ({ label: x.place, md: x.md }))} />
    case 'think':
      return (
        <section className="lbi-think" aria-label={b.title ?? 'How to think of it yourself'}>
          <span className="nx-aside-label">{b.title ?? 'How to think of it yourself'}</span>
          <ol>
            {b.items.map((x, i) => (
              <li key={i}>
                <p className="lbi-think-ask">
                  <Inline text={x.ask} />
                </p>
                <Markdown md={x.md} />
              </li>
            ))}
          </ol>
        </section>
      )
    case 'examples':
      return (
        <section className="op-card" aria-label={b.title ?? 'More examples'}>
          <span className="nx-aside-label">{b.title ?? 'More examples: try, then open'}</span>
          {b.items.map((x, i) => (
            <details key={i} className="lbi-example">
              <summary>
                <span className="lbi-example-ask">
                  <b>{x.title}</b>
                  <span>
                    <Inline text={x.ask} />
                  </span>
                </span>
                <ChevronRight className="nr-deeper-chev" aria-hidden="true" />
              </summary>
              <ol className="nx-steps">
                {x.work.map((w, k) => (
                  <li key={k}>
                    <Markdown md={w} />
                  </li>
                ))}
              </ol>
              <p className="lbi-example-answer">
                <b>Answer:</b> <Inline text={x.answer} />
              </p>
            </details>
          ))}
        </section>
      )
    case 'deeper':
      return <Deeper b={b} bank={bank} />
    case 'stage':
      return (
        <figure className="m-0 space-y-2" data-wide>
          <Suspense fallback={<div className="ai3d-view" aria-busy="true" aria-label={`Loading: ${b.scene.title}`} />}>
            <Stage spec={b.scene} />
          </Suspense>
          {b.caption && <figcaption className="lbi-caption">{b.caption}</figcaption>}
        </figure>
      )
    case 'code':
      return <CodeTabs code={b.code} title={b.title} note={b.note} />
    case 'callout': {
      const c = CALLOUT[b.kind]
      if (c.side)
        return (
          <Sidenote label={b.title ?? c.label} tone={c.tone}>
            <Markdown md={b.md} />
          </Sidenote>
        )
      return (
        <div className="nx-aside" role="note" aria-label={b.title ?? c.label} data-tone={c.tone}>
          <span className="nx-aside-label">{b.title ?? c.label}</span>
          <Markdown md={b.md} />
        </div>
      )
    }
    case 'complexity':
      return (
        <section className="nr-table">
          <h3 className="!mt-0">{b.title ?? 'Complexity'}</h3>
          <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={b.title ?? 'Complexity'}>
            <table>
              <thead>
                <tr>
                  <th>Operation</th>
                  <th>Time</th>
                  {b.rows.some((r) => r.space) && <th>Space</th>}
                  <th>Why</th>
                </tr>
              </thead>
              <tbody>
                {b.rows.map((r, i) => (
                  <tr key={i}>
                    <td className="lbi-strong">{r.op}</td>
                    <td className="lbi-o">{r.time}</td>
                    {b.rows.some((x) => x.space) && <td className="lbi-o">{r.space ?? ''}</td>}
                    <td>{r.note ?? ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )
    case 'check': {
      const qs = b.ids.map((id) => bank.get(id)).filter((q): q is Question => !!q)
      return (
        <section className="nr-check space-y-3">
          <h3 className="!mt-0">{b.title ?? 'Check yourself'}</h3>
          {qs.map((q, i) => (
            <LocalQuestion key={q.id} q={q} index={i + 1} />
          ))}
        </section>
      )
    }
    case 'practice':
      return <PracticeList ids={b.ids} title={b.title} bank={bank} />
    case 'python':
      return <PythonBlock code={b.code} title={b.title} note={b.note} stdin={b.stdin} browser={b.browser} step={b.step} />
    case 'derive':
      return (
        <section className="nr-derive" aria-label={b.title ?? 'Derivation'}>
          {b.title && <h3 className="!mt-0">{b.title}</h3>}
          <ol>
            {b.lines.map((l, i) => (
              <li key={i}>
                <span className="nr-derive-n" aria-hidden="true">
                  ({i + 1})
                </span>
                <span className="nr-derive-tex" tabIndex={0} role="group" aria-label={`Step ${i + 1}`}>
                  <Markdown md={`$$${l.tex}$$`} />
                </span>
                <span className="nr-derive-why">
                  <Markdown md={l.why} />
                </span>
              </li>
            ))}
          </ol>
          {b.result && (
            <div className="nr-derive-result">
              <span className="nx-aside-label">Result</span>
              <Markdown md={b.result} />
            </div>
          )}
        </section>
      )
    case 'lab':
      if ('id' in b) return <PlBlock b={b} bank={bank} />
      return <LabBlock code={b.code} out={b.out} title={b.title} note={b.note} stdin={b.stdin} />
    case 'compare':
      return <CompareTable title={b.title} rows={b.rows} />
    case 'only':
      return <OnlyFor langs={b.langs} blocks={b.blocks} bank={bank} />
    case 'opening':
    case 'start':
    case 'reason':
    case 'tries':
    case 'recipe':
    case 'worked':
    case 'use':
    case 'recap':
    case 'syntax':
    case 'bridge':
    case 'breakit':
    case 'project':
    case 'arrange':
    case 'make':
    case 'review':
    case 'move':
    case 'door':
      return <PlBlock b={b} bank={bank} />
    case 'readmore':
      return (
        <section className="nr-readmore" aria-label="Read more">
          {/* A section of the lesson (level 2 for screen readers, so the outline never skips a level); it keeps the smaller look. */}
          <h3 className="!mt-0" role="heading" aria-level={2}>
            Read more
          </h3>
          <ul>
            {b.items.map((it, i) => {
              const book = BOOKS[it.book]
              return (
                <li key={i}>
                  <span className="lbi-strong">
                    {book ? (
                      <a href={book.url} target="_blank" rel="noreferrer">
                        {book.title}
                      </a>
                    ) : (
                      it.book
                    )}
                  </span>
                  {book?.authors && <span className="lbi-quiet"> · {book.authors}</span>}
                  <span className="lbi-quiet">, {it.where}. </span>
                  <Markdown md={it.why} />
                </li>
              )
            })}
          </ul>
        </section>
      )
    case 'steps':
      return (
        <>
          {b.title && <p className="lbi-steps-head">{b.title}</p>}
          <ol className="nx-steps" aria-label={b.title}>
            {b.items.map((s, i) => (
              <li key={i}>
                <p className="lbi-step-title">{s.title}</p>
                <Markdown md={s.md} />
              </li>
            ))}
          </ol>
        </>
      )
  }
}

/* The same idea in every language; the reader's own language comes first and is marked. */
function CompareTable({ title, rows }: { title?: string; rows: { aspect: string; cells: Partial<Record<PlLang, string>> }[] }) {
  const mine = usePlLang()
  const langs = PL_LANGS.filter((l) => rows.some((r) => r.cells[l.id] !== undefined)).sort((a, b) => Number(b.id === mine) - Number(a.id === mine))
  return (
    <section className="nr-table pl-compare">
      {/* A section of the lesson (level 2 for screen readers, so the outline never skips a level); it keeps the smaller look. */}
      <h3 className="!mt-0" role="heading" aria-level={2}>
        {title ?? 'In every language'}
      </h3>
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={title ?? 'In every language'}>
        <table>
          <thead>
            <tr>
              <th scope="col">
                <span className="sr-only">Aspect</span>
              </th>
              {langs.map((l) => (
                <th key={l.id} className={cn(l.id === mine && 'is-mine')} scope="col">
                  {l.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <th scope="row" className="lbi-strong">
                  {r.aspect}
                </th>
                {langs.map((l) => (
                  <td key={l.id} className={cn(l.id === mine && 'is-mine')}>
                    {r.cells[l.id] !== undefined ? <Markdown md={r.cells[l.id]!} /> : <span className="lbi-quiet">—</span>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

/* Blocks for some languages only (pointers for C and C++, ownership for Rust…). */
function OnlyFor({ langs, blocks, bank }: { langs: PlLang[]; blocks: Block[]; bank: Map<string, Question> }) {
  const mine = usePlLang()
  if (!langs.includes(mine)) return null
  return (
    <>
      {blocks.map((b, i) => (
        <LessonBlock key={i} b={b} bank={bank} />
      ))}
    </>
  )
}
