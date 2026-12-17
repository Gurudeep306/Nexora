/*
  The profile share card under Nexora Ink (04 §4.4): 1200×630 on the page's
  ground. Left: photo or monogram, name, handle, one fact line. Right: the
  level, Solved and a 26-week activity strip in the ink ramp. Bottom left:
  the NexoraGuru mark in ink with its vermilion stop. No gradients, no glow.
  A private profile shows the name and handle only. Colours are read from
  the page's tokens so the downloaded PNG matches the mode on screen.
  Data: GET /api/profile/:username/card (src/profile/view.js cardData).
*/
import { forwardRef } from 'react'
import { MARK_DOT, MARK_G, MARK_N } from '@/components/brand/traversal'
import type { CardColours, CardData } from './shareCard'

const W = 1200
const H = 630
const UI = "Inter, 'Inter Variable', system-ui, sans-serif"
const RAMP = [0, 0.25, 0.45, 0.7, 1]

const initials = (s: string) =>
  s
    .split(/[\s_]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('') || '?'
const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s)

export const ShareCardInk = forwardRef<SVGSVGElement, { card: CardData; colours: CardColours; photo?: string | null }>(function ShareCardInk({ card, colours: c, photo }, ref) {
  const weeks = card.weeks ?? []
  const level = card.level?.text.replace(/^Level /, '') ?? null
  return (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={card.alt} className="pfi-card-svg">
      <rect width={W} height={H} fill={c.bg} />
      {/* Avatar or monogram, 160 px. */}
      <clipPath id="pfi-card-av">
        <circle cx="160" cy="200" r="80" />
      </clipPath>
      <circle cx="160" cy="200" r="80" fill={c.surface} />
      {photo ? (
        <image href={photo} x="80" y="120" width="160" height="160" preserveAspectRatio="xMidYMid slice" clipPath="url(#pfi-card-av)" />
      ) : (
        <text x="160" y="218" textAnchor="middle" fill={c.text2} fontFamily={UI} fontSize="52" fontWeight="600">
          {initials(card.name)}
        </text>
      )}
      <text x="80" y="370" fill={c.text} fontFamily={UI} fontSize="64" fontWeight="700" letterSpacing="-1.5">
        {clip(card.name, 22)}
      </text>
      <text x="80" y="418" fill={c.text2} fontFamily={UI} fontSize="30">
        @{card.username}
      </text>
      {!card.private && card.fact && (
        <text x="80" y="468" fill={c.text2} fontFamily={UI} fontSize="26">
          {card.fact}
        </text>
      )}
      {!card.private && (
        <g>
          {level && (
            <>
              <text x="720" y="150" fill={c.text2} fontFamily={UI} fontSize="24">
                Level
              </text>
              <text x="720" y="198" fill={c.text} fontFamily={UI} fontSize="40" fontWeight="600">
                {clip(level, 22)}
              </text>
            </>
          )}
          <text x="720" y="268" fill={c.text2} fontFamily={UI} fontSize="24">
            Solved
          </text>
          <text x="720" y="320" fill={c.text} fontFamily={UI} fontSize="48" fontWeight="600" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {(card.solved ?? 0).toLocaleString('en-IN')}
          </text>
          <text x="720" y="398" fill={c.text2} fontFamily={UI} fontSize="24">
            Last 26 weeks
          </text>
          {weeks.map((w, i) => (
            <rect key={w.week} x={720 + i * 15} y="418" width="11" height="44" rx="2" fill={w.ink ? c.text : c.surface} fillOpacity={w.ink ? RAMP[w.ink] : 1} />
          ))}
        </g>
      )}
      {/* The mark, 48 px, ink with its vermilion stop; then the address. */}
      <g transform="translate(80 520) scale(1.5)">
        <path d={MARK_N} fill="none" stroke={c.text} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        <path d={MARK_G} fill="none" stroke={c.text} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={MARK_DOT[0]} cy={MARK_DOT[1]} r="2.11" fill={c.stop} />
      </g>
      <text x="146" y="557" fill={c.text} fontFamily={UI} fontSize="26" fontWeight="600">
        NexoraGuru
      </text>
      <text x={W - 80} y="557" textAnchor="end" fill={c.text3} fontFamily={UI} fontSize="24">
        nexoraguru.in/u/{card.username}
      </text>
    </svg>
  )
})
