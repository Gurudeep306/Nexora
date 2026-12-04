import { useEffect, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Modal } from '@/components/ui'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { cn } from '@/lib/utils'

type Rules = {
  xpByRating: { below: number | null; xp: number }[]
  problemLevels: { level: number; name: string; badge: string; xp: number; minProblems: number }[]
  web: { dsaShare: number; lessonXp: number; pyqXp: number }
}

function ratingText(rows: Rules['xpByRating'], i: number) {
  const r = rows[i]
  const from = i === 0 ? null : rows[i - 1].below
  if (from === null) return `Below ${r.below}`
  if (r.below === null) return `${from}+`
  return `${from}–${r.below - 1}`
}

/** Button + crisp modal explaining how Nexora XP and the 11 engineering ranks work. */
export function LevelRules({ currentLevel }: { currentLevel?: number }) {
  const { data } = useApi(() => api.get<Rules & { ok: boolean }>('/api/levels/rules'), [], { cacheKey: 'level-rules' })
  const [open, setOpen] = useState(() => typeof window !== 'undefined' && window.location.hash === '#levels')

  useEffect(() => {
    const onHash = () => {
      if (window.location.hash === '#levels') setOpen(true)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  if (!data) return null
  const share = Math.round(data.web.dsaShare * 100)

  return (
    <div id="levels">
      <button type="button" onClick={() => setOpen(true)} className="pf-rank-rules-btn">
        <span>How levels &amp; XP work</span>
        <ArrowUpRight className="size-3.5" aria-hidden="true" />
      </button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Levels & XP progression"
        description="First Accepted solutions, GATE lessons, and past-paper questions contribute toward your rank."
        size="lg"
      >
        <div className="space-y-5 text-[13px] text-text-secondary">
          <div className="rounded-lg border border-border bg-bg-app p-3.5">
            <h3 className="m-0 mb-2 font-mono text-[11px] font-semibold tracking-wider text-text-muted uppercase">XP by problem rating (first Accepted)</h3>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {data.xpByRating.map((r, i) => (
                <div key={i} className="flex items-center justify-between rounded-md border border-border bg-bg-surface px-2.5 py-1.5">
                  <span className="text-xs text-text-secondary">{ratingText(data.xpByRating, i)}</span>
                  <span className="font-mono text-xs font-semibold text-text-primary tabular-nums">+{r.xp} XP</span>
                </div>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full min-w-[18rem] text-left text-[12.5px]">
              <caption className="sr-only">Rank requirements</caption>
              <thead className="bg-bg-app font-mono text-[10.5px] tracking-wider text-text-muted uppercase">
                <tr>
                  <th scope="col" className="px-3.5 py-2.5 font-semibold">Rank</th>
                  <th scope="col" className="px-3.5 py-2.5 text-right font-semibold">XP Required</th>
                  <th scope="col" className="px-3.5 py-2.5 text-right font-semibold">Problems Solved</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.problemLevels.map((l) => {
                  const isCurrent = l.level === currentLevel
                  return (
                    <tr key={l.level} className={cn(isCurrent && 'bg-accent-brand/8')} aria-current={isCurrent ? 'true' : undefined}>
                      <td className="px-3.5 py-2 font-medium text-text-primary">
                        <span className="font-mono text-text-muted mr-1.5">{String(l.level).padStart(2, '0')}</span>
                        {l.name}
                        {isCurrent && (
                          <span className="ml-2 rounded bg-accent-brand px-1.5 py-0.5 font-mono text-[10px] font-semibold text-on-accent-brand">Current</span>
                        )}
                      </td>
                      <td className="px-3.5 py-2 text-right font-mono tabular-nums text-text-primary">{l.xp.toLocaleString()}</td>
                      <td className="px-3.5 py-2 text-right font-mono tabular-nums text-text-primary">{l.minProblems.toLocaleString()}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <p className="m-0 rounded-lg border border-border bg-bg-app px-3.5 py-2.5 text-xs leading-relaxed text-text-secondary">
            Your Nexus curriculum rank is tracked separately: mastered concepts, <strong className="text-text-primary">{data.web.lessonXp} XP</strong> per completed lesson,{' '}
            <strong className="text-text-primary">{data.web.pyqXp} XP</strong> per solved GATE PYQ, plus <strong className="text-text-primary">{share}%</strong> of your problem XP.
          </p>
        </div>
      </Modal>
    </div>
  )
}
