/*
 * Predicted mocks (GATE → Tests): whole papers we wrote for GATE 2027. The three
 * best predictions stand first, each on its own card; the numbered mocks are a
 * grid of small tiles that keep each one's best score.
 * What the page may claim is in docs/gate/PREDICTED.md.
 */
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/sc/button'
import { GATE_ROUTES } from '@/gate/api'
import type { GateMockPaper } from '@/gate/types'

const FIRST = 20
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
  stats: Map<string, { best: { score: number } }>
  open: Map<string, unknown>
}) {
  const [all, setAll] = useState(false)
  const best = papers.filter((p) => p.kind === 'best').sort((a, b) => (a.number ?? 0) - (b.number ?? 0))
  const mocks = papers.filter((p) => p.kind !== 'best').sort((a, b) => (a.number ?? 0) - (b.number ?? 0))
  const next = mocks.find((p) => open.has(p.id)) ?? mocks.find((p) => !stats.has(p.id))
  const sat = mocks.filter((p) => stats.has(p.id)).length
  const to = (p: GateMockPaper) => `${GATE_ROUTES.cbt}/${encodeURIComponent(p.id)}`

  return (
    <section id="predicted" aria-labelledby="tsi-pred-h">
      <h2 id="tsi-pred-h" className="tsi-h">
        Predicted mocks for GATE 2027
      </h2>
      <p className="tsi-quiet">
        New questions written from the patterns of past papers, all inside the 2027 syllabus. Each paper has 65 questions, 100 marks and 3 hours, and every question has a step-by-step solution.
      </p>

      {best.length > 0 && (
        <>
          <h3 className="tsi-sub">Best predictions</h3>
          <ul className="tsi-best">
            {best.map((p) => {
              const s = stats.get(p.id)
              return (
                <li key={p.id} className="pm-card tsi-best-card">
                  <h4 className="tsi-best-name">{p.title}</h4>
                  <p className="tsi-line">{BEST_LINES[p.number ?? 0]}</p>
                  {s && <p className="tsi-ycard-best tnum">Your best: {score(s.best.score)} / 100</p>}
                  <Button variant="secondary" className="tsi-best-go" render={<Link to={to(p)} />} aria-label={`${open.has(p.id) ? 'Resume' : 'Start'} ${p.title}`}>
                    {open.has(p.id) ? 'Resume' : s ? 'Sit again' : 'Start'}
                  </Button>
                </li>
              )
            })}
          </ul>
          <p className="tsi-quiet">
            Treat these as likely question types, not leaked or promised questions. When we tested the method on past years, about 20 of its 55 predicted types appeared in each real paper.
          </p>
        </>
      )}

      {mocks.length > 0 && (
        <>
          <div className="tsi-head">
            <h3 className="tsi-sub tnum">
              {mocks.length} full mocks{sat > 0 ? ` · ${sat} done` : ''}
            </h3>
            {next && (
              <Link to={to(next)} className="tsi-link">
                {open.has(next.id) ? 'Resume' : 'Start'} mock {next.number}
              </Link>
            )}
          </div>
          <ul id="tsi-mocks" className="tsi-mocks">
            {(all ? mocks : mocks.slice(0, FIRST)).map((p) => {
              const s = stats.get(p.id)
              const state = open.has(p.id) ? 'Resume' : s ? `Best ${score(s.best.score)}` : 'Start'
              return (
                <li key={p.id}>
                  <Link to={to(p)} className="tsi-mock" data-done={s ? '' : undefined}>
                    <span className="tsi-name tnum">Mock {p.number}</span>{' '}
                    <span className="tsi-line tnum">{state}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
          {mocks.length > FIRST && (
            <Button variant="outline" className="tsi-more" aria-expanded={all} aria-controls="tsi-mocks" onClick={() => setAll((v) => !v)}>
              {all ? `Show the first ${FIRST}` : `Show all ${mocks.length}`}
            </Button>
          )}
        </>
      )}
    </section>
  )
}
