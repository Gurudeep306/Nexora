/*
 * Predicted mocks (GATE → Tests): whole papers we wrote for GATE 2027. The three
 * best predictions stand first, each on its own card; the numbered mocks are
 * twenty small tiles at a time. A finished one shows its best score and opens its report.
 * What the page may claim is in docs/gate/PREDICTED.md.
 */
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/sc/button'
import { Segmented } from '@/components/sc/segmented'
import { GATE_ROUTES, type MyPapers } from '@/gate/api'
import type { GateMockPaper } from '@/gate/types'

const BLOCK = 20
const BEST_LINES: Record<number, string> = {
  1: 'Built on our ranked list of the question types most likely in 2027.',
  2: 'The same ranked list, with a second set of new questions.',
  3: 'Adds likely question types that the ranked list leaves out.',
}
const score = (n: number) => String(Math.round(n * 100) / 100)

export function PredictedMocks({
  papers,
  stats,
  open,
}: {
  papers: GateMockPaper[]
  stats: Map<string, MyPapers['papers'][number]>
  open: Map<string, unknown>
}) {
  const best = papers.filter((p) => p.kind === 'best').sort((a, b) => (a.number ?? 0) - (b.number ?? 0))
  const mocks = papers.filter((p) => p.kind !== 'best').sort((a, b) => (a.number ?? 0) - (b.number ?? 0))
  const next = mocks.find((p) => open.has(p.id)) ?? mocks.find((p) => !stats.has(p.id))
  const sat = mocks.filter((p) => stats.has(p.id)).length
  const [picked, setPicked] = useState<number | null>(null)
  // The tiles open on the block that holds the next mock to sit.
  const block = picked ?? Math.floor(Math.max(0, next ? mocks.indexOf(next) : 0) / BLOCK)
  const blocks = Array.from({ length: Math.ceil(mocks.length / BLOCK) }, (_, i) => mocks.slice(i * BLOCK, (i + 1) * BLOCK))
  const sit = (p: GateMockPaper) => `${GATE_ROUTES.cbt}/${encodeURIComponent(p.id)}`

  return (
    <section id="predicted" aria-labelledby="tsi-pred-h">
      <h2 id="tsi-pred-h" className="tsi-h">
        Predicted mocks for GATE 2027
      </h2>
      <p className="tsi-quiet">New questions written from the patterns of past papers, all inside the 2027 syllabus. Each one is a full paper: 65 questions, 100 marks, 3 hours, with a step-by-step solution to every question.</p>

      {best.length > 0 && (
        <>
          <ul className="tsi-best">
            {best.map((p) => {
              const s = stats.get(p.id)
              const going = open.has(p.id)
              return (
                <li key={p.id} className="pm-card tsi-best-card">
                  <span className="tsi-best-no tnum" aria-hidden="true">
                    {p.number}
                  </span>
                  <h3 className="tsi-best-name">{p.title}</h3>
                  <p className="tsi-line">{BEST_LINES[p.number ?? 0]}</p>
                  <div className="tsi-best-foot">
                    <Button variant="secondary" render={<Link to={sit(p)} />} aria-label={`${going ? 'Resume' : s ? 'Sit again' : 'Start'}: ${p.title}`}>
                      {going ? 'Resume' : s ? 'Sit again' : 'Start'}
                    </Button>
                    {s && (
                      <Link to={GATE_ROUTES.test(s.best.attemptId)} className="tsi-plain tnum">
                        {score(s.best.score)} / 100 · Report<span className="sr-only"> for {p.title}</span>
                      </Link>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
          <p className="tsi-quiet">These are likely question types, not leaked or promised questions. When we tested the method on past years, about 20 of its 55 predicted types appeared in each real paper.</p>
        </>
      )}

      {mocks.length > 0 && (
        <div className="pm-card tsi-set">
          <div className="tsi-set-head">
            <div>
              <h3 className="tsi-best-name tnum">{mocks.length} full mocks</h3>
              <p className="tsi-line tnum">{sat ? `${sat} done, ${mocks.length - sat} to go` : 'Start with the first one, or pick any.'}</p>
            </div>
            {next && (
              <Button variant="secondary" render={<Link to={sit(next)} />}>
                {open.has(next.id) ? 'Resume' : 'Start'} mock {next.number}
              </Button>
            )}
          </div>
          {sat > 0 && (
            <div className="tsi-through" aria-hidden="true">
              <span style={{ inlineSize: `${(sat / mocks.length) * 100}%` }} />
            </div>
          )}
          {blocks.length > 1 && (
            <Segmented
              label="Which mocks to show"
              value={String(block)}
              onValueChange={(v) => setPicked(Number(v))}
              options={blocks.map((b, i) => ({ value: String(i), label: `${b[0]!.number}–${b.at(-1)!.number}` }))}
              size="sm"
            />
          )}
          <ul className="tsi-mocks">
            {(blocks[block] ?? []).map((p) => {
              const s = stats.get(p.id)
              const going = open.has(p.id)
              const state = going ? 'open' : s ? 'done' : p === next ? 'next' : undefined
              return (
                <li key={p.id}>
                  <Link
                    to={s && !going ? GATE_ROUTES.test(s.best.attemptId) : sit(p)}
                    className="tsi-mock tnum"
                    data-state={state}
                  >
                    <span className="tsi-mock-no">
                      <span className="sr-only">Mock </span>
                      {p.number}
                    </span>{' '}
                    {state && (
                      <span className="tsi-mock-s">
                        {going ? 'Resume' : s ? score(s.best.score) : 'Next'}
                        {s && !going && <span className="sr-only"> of 100, open the report</span>}
                      </span>
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </section>
  )
}
