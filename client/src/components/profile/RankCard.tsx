import { motion, useReducedMotion } from 'motion/react'
import { Crown } from 'lucide-react'
import { RankGlyph } from '@/components/ui'
import { LEVELS } from '@/components/landing/motifs'
import type { Showcase } from '@/components/social/feed/types'
import { LevelRules } from './LevelRules'

/**
 * Hero partner Bento card: ambient rank glow, animated XP & solve gates,
 * next tier indicator, and full modal progression breakdown.
 */
export function RankCard({ s }: { s: NonNullable<Showcase['stats']> }) {
  const still = useReducedMotion()
  const lv = s.level
  const top = lv.level >= LEVELS.length
  const next = top ? null : LEVELS[lv.level]
  const xpPct = lv.xpForNext ? Math.min(100, (lv.xpInLevel / lv.xpForNext) * 100) : 100
  const gated = !!lv.probGated && lv.probsForNext != null
  const solvesPct = gated && lv.probsForNext ? Math.min(100, ((lv.probsInLevel ?? 0) / lv.probsForNext) * 100) : 100
  const xpLeft = Math.max(0, lv.xpForNext - lv.xpInLevel)
  const solvesLeft = gated ? Math.max(0, (lv.probsForNext ?? 0) - (lv.probsInLevel ?? 0)) : 0

  return (
    <section className="pf-rank-card ui-neon" aria-label="Rank progress">
      <div>
        <div className="pf-rank-top">
          <div className="pf-rank-glyph-wrap">
            <RankGlyph level={lv.level} size={52} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="pf-kicker">
              Rank · Level {lv.level}/{LEVELS.length}
            </p>
            <h2 className="pf-rank-title">{lv.name}</h2>
          </div>
        </div>

        {top ? (
          <div className="mt-4 flex items-start gap-2.5 rounded-lg ui-solid bg-bg-app p-3 text-xs leading-relaxed text-text-secondary">
            <Crown className="mt-0.5 size-4 shrink-0 text-accent-brand" aria-hidden="true" />
            <span>Maximum rank achieved — top tier of the Nexora ladder.</span>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            <Meter
              label="XP progress"
              pct={xpPct}
              still={!!still}
              figure={xpLeft > 0 ? `${xpLeft.toLocaleString('en-IN')} XP left` : 'Complete'}
              done={xpLeft === 0}
            />
            {gated && (
              <Meter
                label="Solves needed"
                pct={solvesPct}
                still={!!still}
                figure={solvesLeft > 0 ? `${solvesLeft.toLocaleString('en-IN')} solves left` : 'Complete'}
                done={solvesLeft === 0}
              />
            )}
          </div>
        )}
      </div>

      {/* The whole ladder, Bit to ∞ Overflow: where you are among the 11 ranks. */}
      <div className="pf-ladder" aria-label={`Rank ${lv.level} of ${LEVELS.length}: ${lv.name}`} role="img">
        <ol>
          {LEVELS.map((name, i) => (
            <li key={name} data-on={i < lv.level || undefined} data-here={i === lv.level - 1 || undefined} title={name} />
          ))}
        </ol>
        <p>
          <span>{LEVELS[0]}</span>
          <span>{LEVELS[LEVELS.length - 1]}</span>
        </p>
      </div>

      <div className="pf-rank-foot">
        {!top && next && (
          <div className="pf-rank-next">
            <span>Next rank</span>
            <strong>{next}</strong>
          </div>
        )}
        <LevelRules currentLevel={lv.level} />
      </div>
    </section>
  )
}

function Meter({ label, pct, figure, done, still }: { label: string; pct: number; figure: string; done: boolean; still: boolean }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-text-secondary">{label}</span>
        <span className={done ? 'font-mono font-semibold text-state-success tabular-nums' : 'font-mono text-text-muted tabular-nums'}>{figure}</span>
      </div>
      <div className="pf-rank-track" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)}>
        <motion.span initial={still ? false : { width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }} />
      </div>
    </div>
  )
}
