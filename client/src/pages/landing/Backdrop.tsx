/*
  The living background of the landing hero and the sign-in page (owner's ask,
  2026-12-18: "make the bg dynamic and very very good"). Three layers, all moved by
  transform only so the compositor does the work (the lag rule): soft colour light in
  the four lesson-card tones drifting slowly, a dot field sliding diagonally, and
  computer-science symbols rising at the sides, kept clear of the text in the middle.
  It plays only while on screen and stands still under reduced motion.
*/
import { useOnScreen } from './useOnScreen'
import '@/components/landing/ink/backdrop.css'

const GLYPHS: [string, number, number, number][] = [
  // symbol, x (%), duration (s), size (px)
  ['O(log n)', 4, 34, 15],
  ['λ', 12, 28, 26],
  ['{ }', 19, 38, 20],
  ['∑', 7, 31, 24],
  ['01', 16, 26, 16],
  ['A ∧ B', 22, 40, 15],
  ['→', 2, 29, 22],
  ['f(n)', 80, 33, 16],
  ['π', 88, 27, 24],
  ['[ ]', 95, 36, 20],
  ['∀x', 84, 30, 18],
  ['≤', 92, 25, 24],
  ['#', 77, 39, 20],
  ['mid', 97, 32, 14],
]

export function Backdrop({ className }: { className?: string }) {
  const [ref, on] = useOnScreen<HTMLDivElement>()
  return (
    <div ref={ref} className={`bd ${className ?? ''}`} data-play={on || undefined} aria-hidden="true">
      <div className="bd-light">
        <span data-c="1" />
        <span data-c="2" />
        <span data-c="3" />
        <span data-c="4" />
      </div>
      <div className="bd-dots" />
      <div className="bd-glyphs">
        {GLYPHS.map(([g, x, d, s], k) => (
          <span key={k} style={{ ['--x' as string]: `${x}%`, ['--d' as string]: `${d}s`, ['--s' as string]: `${s}px`, ['--k' as string]: k }}>
            {g}
          </span>
        ))}
      </div>
    </div>
  )
}
