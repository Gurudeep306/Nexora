/*
  "How levels work" (04 §4.0, D26): the ladder stays as data and is shown
  only here, as a plain table. Your level carries the stop dot and the words
  "You're here". Data: GET /api/levels/rules (unchanged).
*/
import { useState } from 'react'
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/sc/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/sc/table'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'

interface Rules {
  xpByRating: { below: number | null; xp: number }[]
  problemLevels: { level: number; name: string; xp: number; minProblems: number }[]
  web: { dsaShare: number; lessonXp: number; pyqXp: number }
}

function band(rows: Rules['xpByRating'], i: number) {
  const r = rows[i]!
  const from = i === 0 ? null : rows[i - 1]!.below
  if (from === null) return `Below ${r.below}`
  if (r.below === null) return `${from} and up`
  return `${from}–${r.below - 1}`
}

export function LevelsDialog({ current }: { current?: number }) {
  const [open, setOpen] = useState(false)
  const { data } = useApi(() => api.get<{ ok: true } & Rules>('/api/levels/rules'), [open], { cacheKey: 'level-rules-ink', skip: !open })
  return (
    <>
      <button type="button" className="pfi-link" onClick={() => setOpen(true)}>
        How levels work
      </button>
      <Dialog open={open} onOpenChange={setOpen} guard={false}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>How levels work</DialogTitle>
            <DialogDescription>Your first Accepted on a problem earns points by its rating. A level needs both its points and its number of solved problems.</DialogDescription>
          </DialogHeader>
          {/* The body scrolls on short screens: focusable so keyboard users can scroll it. */}
          <DialogBody tabIndex={0} role="region" aria-label="The level ladder">
            {!data ? (
              <p className="pfi-quiet">Loading…</p>
            ) : (
              <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Level</TableHead>
                      <TableHead className="pfi-num">Points</TableHead>
                      <TableHead className="pfi-num">Problems</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.problemLevels.map((l) => (
                      <TableRow key={l.level} aria-current={l.level === current ? 'true' : undefined}>
                        <TableCell>
                          {l.level} · {l.name}
                          {l.level === current && (
                            <span className="pfi-here">
                              <span className="pfi-stop" aria-hidden="true" /> You're here
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="pfi-num">{l.xp.toLocaleString('en-IN')}</TableCell>
                        <TableCell className="pfi-num">{l.minProblems.toLocaleString('en-IN')}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <p className="pfi-quiet pfi-rules">
                  Points per first Accepted, by the problem's rating: {data.xpByRating.map((r, i) => `${band(data.xpByRating, i)}: ${r.xp}`).join(' · ')}.
                </p>
              </>
            )}
          </DialogBody>
        </DialogContent>
      </Dialog>
    </>
  )
}
