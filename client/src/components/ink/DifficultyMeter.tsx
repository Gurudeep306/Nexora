/*
  Nexora Ink difficulty (docs/redesign/04-practice-gate.md §1.4, D27): the
  number, then three 3×10px bars in ink. Never coloured. Bands: ≤ 1199 one
  bar, 1200–1899 two, ≥ 1900 three. Unrated problems show the bars only when a
  band is known, else a dash.
*/
import { difficultyBars, difficultyWord } from '@/pages/problems/problemsLogic'
import { cn } from '@/lib/utils'
import './practice.css'

export function DifficultyMeter({ rating, className }: { rating: number | null | undefined; className?: string }) {
  const bars = difficultyBars(rating)
  if (!bars) return <span className={cn('ipr-diff is-none', className)}>—<span className="sr-only">Unrated</span></span>
  const word = difficultyWord(rating)
  const label = `Difficulty ${rating}, ${word}`
  return (
    <span className={cn('ipr-diff', className)} title={`Difficulty ${rating} · ${word} for this site`}>
      <span aria-hidden="true" className="ipr-diff-n t-num">{rating}</span>
      <span aria-hidden="true" className="ipr-diff-bars">
        {[1, 2, 3].map((i) => (
          <span key={i} className={i <= bars ? 'is-on' : undefined} />
        ))}
      </span>
      <span className="sr-only">{label}</span>
    </span>
  )
}
