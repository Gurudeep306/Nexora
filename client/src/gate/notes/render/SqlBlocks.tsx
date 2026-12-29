/*
  SQL in a lesson. :::sql is a query with what PostgreSQL answered when the notes
  were built; "Change it and run it" puts the editor in its place. :::solve is a
  problem whose answer is run and checked. Both work without a server.
*/
import { lazy, Suspense, useState } from 'react'
import { Button } from '@/components/sc/button'
import { Results } from '@/sql/ui/Results'
import { SqlText } from '@/sql/ui/SqlText'
import type { DirectiveNode, Node } from '../types'
import { markChecked } from '../progress'
import { useTest } from './testContext'
import { SOLVED, TRIED } from './testRules'
import { Nodes, QuestionRow, useDomId, useNotesContext } from './NotesContent'

const SqlPad = lazy(() => import('@/sql/ui/SqlPad').then((m) => ({ default: m.SqlPad })))
const SolveCard = lazy(() => import('@/sql/ui/SolveCard').then((m) => ({ default: m.SolveCard<Node[]> })))

export function SqlBlock({ node }: { node: DirectiveNode }) {
  const did = useDomId()
  const { db, title, guess } = node.attrs
  const [open, setOpen] = useState(false)
  const [seen, setSeen] = useState(!guess)
  const ran = node.ran && seen ? { ...node.ran, ms: 0 } : undefined
  const still = (
    <div className="sp">
      {title && <p className="sq-title">{title}</p>}
      <SqlText sql={node.sql ?? ''} />
      <div className="sq-shown">
        {seen ? (
          ran && <Results ran={ran} />
        ) : (
          <div className="sq-guess">
            <span>{guess}</span>
            <Button size="sm" variant="secondary" onClick={() => setSeen(true)}>Show what it gives</Button>
          </div>
        )}
      </div>
      <div className="sq-try">
        <button type="button" className="sp-link" onClick={() => setOpen(true)}>Change it and run it</button>
      </div>
    </div>
  )
  return (
    <div id={did(node.id)} data-block="sql" data-block-id={node.id} data-depth={node.depth} className="nb nb-bare nb-sql">
      {open ? (
        <Suspense fallback={still}>
          <SqlPad db={db} setup={node.setup} start={node.sql} label={title ?? 'The query of this lesson'} known={ran} />
        </Suspense>
      ) : (
        still
      )}
    </div>
  )
}

const LEVEL = { easy: 'Easy', medium: 'Medium', hard: 'Hard' }

export function SolveSlot({ node }: { node: DirectiveNode }) {
  const ctx = useNotesContext()
  const did = useDomId()
  const p = ctx?.solves?.[node.attrs.id!]
  const test = useTest()
  if (!p) return <p className="nb-missing">This problem is not available.</p>
  const card = (
    <Suspense fallback={<div className="nb-loading" aria-busy="true" />}>
      <SolveCard
        p={p}
        // Under the clock of a timed test there is no help; afterwards the solution stands ready.
        alone={test?.phase === 'running'}
        solved={test?.phase !== 'open' && test?.answers[p.id] === SOLVED}
        draw={(n) => <Nodes nodes={n} />}
        // An answer, right or wrong, counts towards finishing the lesson.
        onTried={(ok) => {
          if (test?.phase === 'running' && test.answers[p.id] !== SOLVED) test.record(p.id, ok ? SOLVED : TRIED)
          if (ctx && !ctx.idPrefix && ctx.lessonId) markChecked(ctx.subject.id, ctx.lessonId, p.id)
        }}
      />
    </Suspense>
  )
  const kept = test && test.phase !== 'open' ? test.answers[p.id] : undefined
  if (node.attrs.view === 'row')
    return (
      <QuestionRow node={{ ...node, attrs: { ...node.attrs, title: p.title } }} tag={kept === SOLVED ? 'Solved' : kept === TRIED ? 'Tried' : test?.phase === 'done' ? 'Not tried' : 'Write SQL'} facts={[LEVEL[p.level], ...(test?.phase === 'running' ? [] : (p.tags ?? []).slice(0, 1))].join(' · ')}>
        {card}
      </QuestionRow>
    )
  return (
    <div id={did(node.id)} data-block="solve" data-block-id={node.id} data-depth={node.depth} className="nb nb-bare nb-solve">
      {card}
    </div>
  )
}
