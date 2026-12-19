/*
  The landing's lesson cards (owner's pick 2026-12-18: Brilliant's real exercise cards
  under the headline, with rich motion; standing straight in a moving row). Each card is one real idea from a
  NexoraGuru course, drawn in SVG/HTML and moved by CSS keyframes only (no script per
  frame: the lag rule). A card plays while it is on screen and stops off screen; under
  reduced motion each shows its finished picture. Every card links to its subject.
*/
import type { ReactNode } from 'react'
import { useOnScreen } from './useOnScreen'
import { Link } from 'react-router-dom'
import '@/components/landing/ink/cards.css'

type CardProps = { to: string; tone: string; subject: string; ask: string; children: ReactNode; className?: string; tabIndex?: number }

export function LessonCard({ to, tone, subject, ask, children, className, tabIndex }: CardProps) {
  return (
    <Link to={to} className={`lc ${className ?? ''}`} data-tone={tone} tabIndex={tabIndex}>
      <span className="lc-subject">{subject}</span>
      <span className="lc-ask">{ask}</span>
      <span className="lc-art" aria-hidden="true">
        {children}
      </span>
    </Link>
  )
}

/* 1. Binary search: the window halves, mid lands on 42. */
export function ArtSearch() {
  const a = [3, 8, 12, 17, 23, 31, 42, 56]
  return (
    <span className="a-search">
      {a.map((v, k) => (
        <span key={v} className="a-search-c" data-d={k <= 3 ? 1 : k === 6 ? undefined : 2}>
          {v}
        </span>
      ))}
      <span className="a-search-mid" />
    </span>
  )
}

/* 2. A stack: push 4, push 9, push 2, pop → 2. */
export function ArtStack() {
  return (
    <span className="a-stack">
      <span className="a-stack-well" />
      <span className="a-stack-b" data-i="0">
        4
      </span>
      <span className="a-stack-b" data-i="1">
        9
      </span>
      <span className="a-stack-b" data-i="2">
        2
      </span>
      <span className="a-stack-out">pop → 2</span>
    </span>
  )
}

/* 3. Breadth-first search: the frontier lights level by level. */
export function ArtBfs() {
  const nodes: [number, number, number][] = [
    [60, 18, 0],
    [28, 52, 1],
    [92, 52, 1],
    [14, 90, 2],
    [46, 90, 2],
    [80, 90, 2],
    [108, 90, 2],
  ]
  const edges = [
    [0, 1],
    [0, 2],
    [1, 3],
    [1, 4],
    [2, 5],
    [2, 6],
  ]
  return (
    <svg className="a-bfs" viewBox="0 0 122 108">
      {edges.map(([a, b]) => (
        <line key={`${a}${b}`} x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} className="a-bfs-e" style={{ ['--l' as string]: nodes[b][2] }} />
      ))}
      {nodes.map(([x, y, l], k) => (
        <g key={k} className="a-bfs-n" style={{ ['--l' as string]: l }}>
          <circle cx={x} cy={y} r={9} />
          <text x={x} y={y + 3.5} textAnchor="middle">
            {String.fromCharCode(65 + k)}
          </text>
        </g>
      ))}
    </svg>
  )
}

/* 4. Bubble sort: the tallest bar bubbles to the end. */
export function ArtSort() {
  const h = [62, 30, 84, 46, 20, 70]
  return (
    <span className="a-sort">
      {h.map((v, k) => (
        <span key={k} className="a-sort-b" data-k={k} style={{ ['--h' as string]: `${v}%`, ['--k' as string]: k }} />
      ))}
    </span>
  )
}

/* 5. An AND gate: the output lights only when both inputs are 1. */
export function ArtGate() {
  return (
    <svg className="a-gate" viewBox="0 0 130 84">
      <line x1="6" y1="28" x2="44" y2="28" className="a-gate-w a-gate-a" />
      <line x1="6" y1="56" x2="44" y2="56" className="a-gate-w a-gate-b" />
      <path d="M44 14 H70 A28 28 0 0 1 70 70 H44 Z" className="a-gate-body" />
      <line x1="98" y1="42" x2="124" y2="42" className="a-gate-w a-gate-y" />
      <text x="2" y="22" className="a-gate-t">
        A
      </text>
      <text x="2" y="50" className="a-gate-t">
        B
      </text>
      <text x="58" y="46" className="a-gate-l">
        AND
      </text>
    </svg>
  )
}

/* 6. Round robin, quantum 2: the bars fill in turn. */
export function ArtRr() {
  const runs: [string, number][] = [
    ['P1', 0],
    ['P2', 1],
    ['P3', 2],
    ['P1', 3],
    ['P2', 4],
  ]
  return (
    <span className="a-rr">
      <span className="a-rr-row">
        {runs.map(([p, k]) => (
          <span key={k} className="a-rr-s" data-p={p} style={{ ['--k' as string]: k }}>
            {p}
          </span>
        ))}
      </span>
      <span className="a-rr-axis">
        <span>0</span>
        <span>2</span>
        <span>4</span>
        <span>6</span>
        <span>8</span>
        <span>10</span>
      </span>
    </span>
  )
}

/* 7. A GATE question: the two right options are checked. */
export function ArtGateQ() {
  const opts: [string, boolean][] = [
    ['FIFO', false],
    ['Round robin', false],
    ['Priority', true],
    ['Shortest job first', true],
  ]
  return (
    <span className="a-q">
      {opts.map(([o, ok], k) => (
        <span key={o} className="a-q-o" data-ok={ok || undefined} style={{ ['--k' as string]: k }}>
          <span className="a-q-dot" />
          {o}
        </span>
      ))}
    </span>
  )
}

const CARDS: { to: string; tone: string; subject: string; ask: string; Art: () => ReactNode }[] = [
  { to: '/courses/os', tone: 'sky', subject: 'Operating Systems', ask: 'Round robin, quantum 2. Who runs at t = 6?', Art: ArtRr },
  { to: '/courses/dsa', tone: 'amber', subject: 'Data Structures', ask: 'Push 4, 9, 2. What does pop() return?', Art: ArtStack },
  { to: '/courses/dl', tone: 'rose', subject: 'Digital Logic', ask: 'When is A AND B equal to 1?', Art: ArtGate },
  { to: '/courses/dsa', tone: 'blue', subject: 'Algorithms', ask: 'Find 42. How many looks does it take?', Art: ArtSearch },
  { to: '/courses/algo', tone: 'jade', subject: 'Graphs', ask: 'Which nodes does BFS visit second?', Art: ArtBfs },
  { to: '/courses/algo', tone: 'violet', subject: 'Sorting', ask: 'Bubble sort: where does the tallest go?', Art: ArtSort },
  { to: '/gate/pyqs', tone: 'orange', subject: 'GATE CSE · Operating Systems', ask: 'Which can cause starvation?', Art: ArtGateQ },
]

/**
 * The row under the headline (owner, 2026-12-18: straight cards, everything moving):
 * the seven cards stand level and glide slowly left in an endless loop, each playing
 * its lesson. Hover or focus stops the row; the second copy is only for the loop
 * (hidden from screen readers, out of the tab order). Off screen everything pauses.
 */
export function CardFan() {
  const [ref, on] = useOnScreen<HTMLDivElement>()
  return (
    <div ref={ref} className="lc-row" data-play={on || undefined} role="group" aria-label="Lessons you can open">
      <div className="lc-track">
        {[0, 1].map((copy) =>
          CARDS.map(({ Art, ...c }, k) => (
            <div key={`${copy}-${k}`} className="lc-slot" data-copy={copy || undefined} aria-hidden={copy ? true : undefined} style={{ ['--i' as string]: k }}>
              <LessonCard {...c} tabIndex={copy ? -1 : undefined}>
                <Art />
              </LessonCard>
            </div>
          )),
        )}
      </div>
    </div>
  )
}
