/*
  The subject pictures: one drawing per subject that shows what the subject is
  about (a logic gate for Digital Logic, a memory pyramid for Computer
  Organisation, a sieve of primes for Number Theory …). Every picture keeps the
  same grammar so a shelf of them reads as one set:

    - a 64×64 box; the tile behind is drawn by SubjectArt, not here;
    - shapes only, in four tones of the subject's hue: `soft` (the quiet
      shape), `solid` (the main shape), `deep` (the one accent) and `paper`
      (cut-outs in the card's own colour);
    - strokes are round-capped and 2.5–5 wide, so the drawings survive 32px;
    - no text, no letters, no logos (language subjects show an idea of the
      language, never its trademark).

  Research and sources: docs/redesign/polish/research/subject-art.md.
  `tests/subject-art.test.js` checks that every subject has its own drawing.
*/
import type { ReactNode } from 'react'

export interface Tones {
  soft: string
  solid: string
  deep: string
  paper: string
}
export type Motif = (t: Tones) => ReactNode

/** A straight arrow from (x1,y1) to (x2,y2) with a filled head, in one colour. */
function arrow(x1: number, y1: number, x2: number, y2: number, color: string, w = 3.5, head = 7): ReactNode {
  const dx = x2 - x1
  const dy = y2 - y1
  const len = Math.hypot(dx, dy) || 1
  const ux = dx / len
  const uy = dy / len
  // The shaft stops where the head begins, so the round cap never shows through the point.
  const bx = x2 - ux * head
  const by = y2 - uy * head
  const px = -uy * head * 0.62
  const py = ux * head * 0.62
  const r = (n: number) => Math.round(n * 100) / 100
  return (
    <>
      <path d={`M${r(x1)} ${r(y1)} L${r(bx + ux)} ${r(by + uy)}`} stroke={color} strokeWidth={w} strokeLinecap="round" fill="none" />
      <path d={`M${r(x2)} ${r(y2)} L${r(bx + px)} ${r(by + py)} L${r(bx - px)} ${r(by - py)} Z`} fill={color} strokeLinejoin="round" stroke={color} strokeWidth={1.5} />
    </>
  )
}

/** A four-point sparkle centred on (cx,cy) with radius r. */
function sparkle(cx: number, cy: number, r: number, fill: string): ReactNode {
  const k = r * 0.16
  return <path d={`M${cx} ${cy - r} C${cx + k} ${cy - k} ${cx + k} ${cy - k} ${cx + r} ${cy} C${cx + k} ${cy + k} ${cx + k} ${cy + k} ${cx} ${cy + r} C${cx - k} ${cy + k} ${cx - k} ${cy + k} ${cx - r} ${cy} C${cx - k} ${cy - k} ${cx - k} ${cy - k} ${cx} ${cy - r} Z`} fill={fill} />
}

/** A five-point star centred on (cx,cy). */
function star(cx: number, cy: number, r: number, fill: string): ReactNode {
  const pts: string[] = []
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 ? r * 0.45 : r
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    pts.push(`${Math.round((cx + rr * Math.cos(a)) * 100) / 100} ${Math.round((cy + rr * Math.sin(a)) * 100) / 100}`)
  }
  return <path d={`M${pts.join(' L')} Z`} fill={fill} stroke={fill} strokeWidth={1.5} strokeLinejoin="round" />
}

const line = (d: string, color: string, w = 3) => <path d={d} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />

export const MOTIFS: Record<string, Motif> = {
  /* ── Core computer science ─────────────────────────────────────────── */

  // A binary tree with one root-to-leaf path picked out.
  dsa: ({ soft, solid, deep, paper }) => (
    <>
      {line('M32 16 L44 32 M44 32 L38 48 M44 32 L52 48 M20 32 L12 48', soft, 3)}
      {line('M32 16 L20 32 L28 48', deep, 3.5)}
      <circle cx="44" cy="32" r="5.5" fill={soft} />
      <circle cx="12" cy="48" r="4.5" fill={soft} />
      <circle cx="38" cy="48" r="4.5" fill={soft} />
      <circle cx="52" cy="48" r="4.5" fill={soft} />
      <circle cx="32" cy="16" r="7" fill={solid} />
      <circle cx="20" cy="32" r="5.5" fill={solid} />
      <circle cx="28" cy="48" r="5.5" fill={deep} />
      <circle cx="32" cy="16" r="2.5" fill={paper} />
    </>
  ),

  // An AND gate: two inputs, one output, the output signal lit.
  dl: ({ soft, solid, deep, paper }) => (
    <>
      {line('M6 24 H16 M6 40 H16', soft, 3.5)}
      {line('M46 32 H55', deep, 3.5)}
      <path d="M14 16 H31 A16 16 0 0 1 31 48 H14 Z" fill={solid} />
      <path d="M31 16 A16 16 0 0 1 31 48 Z" fill={deep} opacity="0.35" />
      <circle cx="6" cy="24" r="3.5" fill={soft} />
      <circle cx="6" cy="40" r="3.5" fill={soft} />
      <circle cx="56" cy="32" r="5" fill={deep} />
      <circle cx="56" cy="32" r="2" fill={paper} />
    </>
  ),

  // The memory hierarchy: registers at the top, the disk at the bottom.
  coa: ({ soft, solid, deep, paper }) => (
    <>
      <path d="M28 9 H36 L39.5 19 H24.5 Z" fill={deep} strokeLinejoin="round" stroke={deep} strokeWidth="2" />
      <path d="M23.5 23 H40.5 L44 33 H20 Z" fill={solid} strokeLinejoin="round" stroke={solid} strokeWidth="2" />
      <path d="M19 37 H45 L48.5 47 H15.5 Z" fill={solid} opacity="0.7" strokeLinejoin="round" stroke={solid} strokeWidth="2" />
      <path d="M14.5 51 H49.5 L52 57 H12 Z" fill={soft} strokeLinejoin="round" stroke={soft} strokeWidth="2" />
      <rect x="29" y="12.5" width="6" height="3" rx="1.5" fill={paper} />
      <rect x="26" y="26.5" width="12" height="3" rx="1.5" fill={paper} />
    </>
  ),

  // Process windows over a scheduler's timeline.
  os: ({ soft, solid, deep, paper }) => (
    <>
      <rect x="20" y="8" width="36" height="28" rx="5" fill={soft} />
      <rect x="8" y="17" width="38" height="28" rx="5" fill={solid} />
      <path d="M13 17 H41 A5 5 0 0 1 46 22 V24 H8 V22 A5 5 0 0 1 13 17 Z" fill={deep} />
      <circle cx="13" cy="20.5" r="1.6" fill={paper} />
      <circle cx="18" cy="20.5" r="1.6" fill={paper} />
      <rect x="13" y="29" width="18" height="3" rx="1.5" fill={paper} />
      <rect x="13" y="35" width="11" height="3" rx="1.5" fill={paper} opacity="0.7" />
      <rect x="8" y="50" width="13" height="6" rx="3" fill={solid} />
      <rect x="23" y="50" width="9" height="6" rx="3" fill={deep} />
      <rect x="34" y="50" width="22" height="6" rx="3" fill={soft} />
    </>
  ),

  // A database: the cylinder, its rows as bands.
  dbms: ({ soft, solid, deep, paper }) => (
    <>
      <path d="M12 16 V48 A20 7 0 0 0 52 48 V16 Z" fill={solid} />
      {line('M12 27 A20 7 0 0 0 52 27', paper, 2.5)}
      {line('M12 38 A20 7 0 0 0 52 38', paper, 2.5)}
      <ellipse cx="32" cy="16" rx="20" ry="7" fill={deep} />
      <ellipse cx="32" cy="16" rx="13" ry="3.6" fill={soft} opacity="0.55" />
      <circle cx="44" cy="45" r="2" fill={paper} />
      <circle cx="44" cy="34" r="2" fill={paper} />
    </>
  ),

  // A small network: a router in the middle, hosts around it, one packet in flight.
  cn: ({ soft, solid, deep, paper }) => (
    <>
      {line('M32 32 L13 15 M32 32 L52 14 M32 32 L52 50 M32 32 L12 49 M13 15 L52 14', soft, 3)}
      <circle cx="13" cy="15" r="6" fill={soft} />
      <circle cx="52" cy="14" r="6" fill={soft} />
      <circle cx="12" cy="49" r="6" fill={solid} />
      <circle cx="52" cy="50" r="6" fill={solid} />
      <circle cx="32" cy="32" r="10" fill={solid} />
      <circle cx="32" cy="32" r="4" fill={paper} />
      <rect x="38" y="36.5" width="8" height="8" rx="2" fill={deep} transform="rotate(45 42 40.5)" />
    </>
  ),

  // A finite automaton: a start arrow, a state, a transition, an accepting state.
  toc: ({ soft, solid, deep, paper }) => (
    <>
      {arrow(2, 40, 8.5, 40, soft, 3, 6)}
      {line('M23 31 Q31 13 37.4 30.4', deep, 3)}
      {arrow(35.6, 25.8, 38.2, 32.2, deep, 3, 6)}
      {line('M13 49 C8 60 30 60 26 51', soft, 3)}
      {arrow(27, 54, 25.2, 48.6, soft, 3, 5.5)}
      <circle cx="19" cy="40" r="10" fill={solid} />
      <circle cx="46" cy="40" r="11" fill="none" stroke={deep} strokeWidth="3" />
      <circle cx="46" cy="40" r="7" fill={solid} />
      <circle cx="19" cy="40" r="3" fill={paper} />
    </>
  ),

  // A compiler: tokens go in, a parse tree comes out.
  cd: ({ soft, solid, deep, paper }) => (
    <>
      <rect x="6" y="14" width="16" height="7" rx="3.5" fill={soft} />
      <rect x="6" y="28" width="11" height="7" rx="3.5" fill={solid} />
      <rect x="6" y="42" width="18" height="7" rx="3.5" fill={soft} />
      {line('M27 25 L33 32 L27 39', deep, 3.5)}
      {line('M48 16 L40 33 M48 16 L56 33 M40 33 L36 48 M40 33 L45 48', solid, 3)}
      <circle cx="48" cy="16" r="5.5" fill={deep} />
      <circle cx="40" cy="33" r="4.5" fill={solid} />
      <circle cx="56" cy="33" r="4.5" fill={solid} />
      <circle cx="36" cy="48" r="4" fill={soft} />
      <circle cx="45" cy="48" r="4" fill={soft} />
      <circle cx="48" cy="16" r="2" fill={paper} />
    </>
  ),

  // Sorting: bars nearly in order, the two being swapped picked out.
  algo: ({ soft, solid, deep }) => (
    <>
      <rect x="8" y="42" width="8" height="14" rx="3" fill={soft} />
      <rect x="19" y="26" width="8" height="30" rx="3" fill={solid} />
      <rect x="30" y="34" width="8" height="22" rx="3" fill={deep} />
      <rect x="41" y="20" width="8" height="36" rx="3" fill={soft} />
      <rect x="52" y="12" width="8" height="44" rx="3" fill={soft} />
      {line('M23 20 Q28.5 8 34 26', deep, 2.8)}
      {arrow(33, 21, 34, 28, deep, 2.8, 5.5)}
    </>
  ),

  /* ── Mathematics ───────────────────────────────────────────────────── */

  // Two sets and what they share.
  dm: ({ soft, solid, deep, paper }) => (
    <>
      <circle cx="23" cy="32" r="16" fill={soft} />
      <circle cx="41" cy="32" r="16" fill={solid} />
      <path d="M32 18.75 A16 16 0 0 1 32 45.25 A16 16 0 0 1 32 18.75 Z" fill={deep} />
      <circle cx="16" cy="28" r="2.4" fill={paper} />
      <circle cx="19" cy="38" r="2.4" fill={paper} />
      <circle cx="32" cy="32" r="2.4" fill={paper} />
      <circle cx="47" cy="27" r="2.4" fill={paper} />
    </>
  ),

  // Two vectors and the parallelogram they span.
  la: ({ soft, solid, deep }) => (
    <>
      <path d="M12 52 L44 44 L54 12 L22 20 Z" fill={soft} strokeLinejoin="round" stroke={soft} strokeWidth="2" />
      {arrow(12, 52, 44, 44, solid, 4, 8)}
      {arrow(12, 52, 22, 20, deep, 4, 8)}
      <circle cx="12" cy="52" r="4" fill={deep} />
    </>
  ),

  // Two dice.
  prob: ({ soft, solid, deep, paper }) => (
    <>
      <g transform="rotate(14 44 22)">
        <rect x="32" y="10" width="24" height="24" rx="6" fill={soft} />
        <circle cx="38" cy="16" r="2.3" fill={deep} />
        <circle cx="44" cy="22" r="2.3" fill={deep} />
        <circle cx="50" cy="28" r="2.3" fill={deep} />
      </g>
      <g transform="rotate(-10 23 39)">
        <rect x="8" y="24" width="30" height="30" rx="7" fill={solid} />
        <circle cx="15.5" cy="31.5" r="2.6" fill={paper} />
        <circle cx="30.5" cy="31.5" r="2.6" fill={paper} />
        <circle cx="23" cy="39" r="2.6" fill={paper} />
        <circle cx="15.5" cy="46.5" r="2.6" fill={paper} />
        <circle cx="30.5" cy="46.5" r="2.6" fill={paper} />
      </g>
    </>
  ),

  // A curve, the area under it and a tangent.
  calc: ({ soft, solid, deep }) => (
    <>
      <path d="M8 54 V44 C18 42 24 22 36 18 C44 16 50 20 56 26 V54 Z" fill={soft} />
      {line('M8 44 C18 42 24 22 36 18 C44 16 50 20 56 26', solid, 4)}
      {line('M20 15 L54 21', deep, 3)}
      <circle cx="36.4" cy="18" r="4.5" fill={deep} />
      {line('M8 56 H56', solid, 2.5)}
    </>
  ),

  statistics: ({ soft, solid, deep }) => (
    <>
      <rect x="9" y="46" width="7" height="10" rx="2" fill={soft} />
      <rect x="18" y="34" width="7" height="22" rx="2" fill={soft} />
      <rect x="27" y="20" width="7" height="36" rx="2" fill={soft} />
      <rect x="36" y="27" width="7" height="29" rx="2" fill={soft} />
      <rect x="45" y="42" width="7" height="14" rx="2" fill={soft} />
      {line('M5 54 C16 52 20 14 31 14 C42 14 46 52 59 54', solid, 3.5)}
      {line('M31 9 V56', deep, 2.5)}
      <circle cx="31" cy="9" r="3" fill={deep} />
    </>
  ),

  // A sieve: the primes from 1 to 25 lit.
  'number-theory': ({ soft, solid, deep }) => {
    const primes = new Set([2, 3, 5, 7, 11, 13, 17, 19, 23])
    const cells: ReactNode[] = []
    for (let n = 1; n <= 25; n++) {
      const r = Math.floor((n - 1) / 5)
      const c = (n - 1) % 5
      const fill = n === 2 ? deep : primes.has(n) ? solid : soft
      cells.push(<rect key={n} x={8 + c * 10} y={8 + r * 10} width="8" height="8" rx="2.4" fill={fill} opacity={primes.has(n) ? 1 : 0.75} />)
    }
    return <>{cells}</>
  },

  // Newton's method: tangents stepping towards the root.
  'numerical-methods': ({ soft, solid, deep }) => (
    <>
      {line('M6 44 H58', soft, 3)}
      {line('M10 56 C24 53 36 42 52 12', solid, 4)}
      {line('M48.6 20 L35 44', deep, 2.5)}
      {line('M35 44 V39.6', deep, 2)}
      {line('M35 39.6 L28.6 44', deep, 2.5)}
      <circle cx="48.6" cy="20" r="3.6" fill={deep} />
      <circle cx="35" cy="39.6" r="3" fill={deep} />
      <circle cx="26.5" cy="44" r="4" fill={solid} />
    </>
  ),

  // A graph with a path through it.
  'graph-theory': ({ soft, solid, deep, paper }) => (
    <>
      {line('M14 20 L36 11 L53 29 L40 53 L15 46 Z M14 20 L53 29 M36 11 L40 53', soft, 3)}
      {line('M15 46 L14 20 L36 11 L53 29', deep, 3.5)}
      <circle cx="14" cy="20" r="6" fill={solid} />
      <circle cx="36" cy="11" r="6" fill={solid} />
      <circle cx="53" cy="29" r="6" fill={deep} />
      <circle cx="40" cy="53" r="6" fill={soft} />
      <circle cx="15" cy="46" r="6" fill={deep} />
      <circle cx="15" cy="46" r="2.2" fill={paper} />
      <circle cx="53" cy="29" r="2.2" fill={paper} />
    </>
  ),

  // A puzzle: two pieces that fit.
  ga: ({ soft, solid, deep, paper }) => (
    <>
      <rect x="34" y="20" width="22" height="30" rx="4" fill={soft} />
      <circle cx="45" cy="20" r="5.5" fill={soft} />
      <rect x="8" y="20" width="24" height="30" rx="4" fill={solid} />
      <circle cx="33" cy="35" r="5.5" fill={solid} />
      <circle cx="20" cy="50" r="5.5" fill={solid} />
      <circle cx="20" cy="31" r="4" fill={deep} />
      <circle cx="20" cy="31" r="1.6" fill={paper} />
    </>
  ),

  /* ── Programming languages: an idea of each language, never its logo ── */

  // C: memory cells and a pointer into them.
  c: ({ soft, solid, deep, paper }) => (
    <>
      <rect x="8" y="10" width="14" height="14" rx="3" fill={soft} />
      <rect x="25" y="10" width="14" height="14" rx="3" fill={solid} />
      <rect x="42" y="10" width="14" height="14" rx="3" fill={soft} />
      <rect x="8" y="40" width="20" height="14" rx="3" fill={deep} />
      <circle cx="18" cy="47" r="2.6" fill={paper} />
      {line('M18 47 C34 47 32 38 32 31', deep, 3)}
      {arrow(32, 33, 32, 25.5, deep, 3, 6)}
      <rect x="29" y="14.5" width="6" height="5" rx="1.5" fill={paper} />
    </>
  ),

  // Python: blocks made by indentation.
  python: ({ soft, solid, deep }) => (
    <>
      {line('M11 16 V50', soft, 2)}
      {line('M20 26 V42', soft, 2)}
      <rect x="8" y="9" width="30" height="7" rx="3.5" fill={solid} />
      <rect x="16" y="19" width="26" height="7" rx="3.5" fill={deep} />
      <rect x="24" y="29" width="30" height="7" rx="3.5" fill={solid} opacity="0.75" />
      <rect x="24" y="39" width="20" height="7" rx="3.5" fill={solid} opacity="0.75" />
      <rect x="16" y="49" width="18" height="7" rx="3.5" fill={soft} />
    </>
  ),

  // Java: a cup of coffee.
  java: ({ soft, solid, deep }) => (
    <>
      {line('M24 8 C20 12 28 14 24 19 M33 8 C29 12 37 14 33 19', deep, 2.8)}
      <ellipse cx="29" cy="54" rx="21" ry="4" fill={soft} />
      <circle cx="44" cy="35" r="7" fill="none" stroke={deep} strokeWidth="4" />
      <path d="M12 24 H46 V36 A15 15 0 0 1 31 51 H27 A15 15 0 0 1 12 36 Z" fill={solid} />
      <rect x="12" y="24" width="34" height="5" rx="2" fill={deep} opacity="0.4" />
    </>
  ),

  // C++: a class box and the two pluses.
  cpp: ({ soft, solid, deep, paper }) => (
    <>
      <rect x="6" y="14" width="26" height="36" rx="5" fill={soft} />
      <rect x="6" y="14" width="26" height="10" rx="5" fill={solid} />
      <rect x="6" y="20" width="26" height="4" fill={solid} />
      <rect x="11" y="30" width="16" height="3.5" rx="1.75" fill={paper} />
      <rect x="11" y="38" width="11" height="3.5" rx="1.75" fill={paper} />
      <path d="M41 20 V34 M34 27 H48" stroke={solid} strokeWidth="5.5" strokeLinecap="round" />
      <path d="M49 36 V50 M42 43 H56" stroke={deep} strokeWidth="5.5" strokeLinecap="round" />
    </>
  ),

  // JavaScript: an object in braces, and the event loop.
  javascript: ({ soft, solid, deep }) => (
    <>
      <circle cx="32" cy="32" r="21" fill="none" stroke={soft} strokeWidth="3" strokeDasharray="5 6" strokeLinecap="round" />
      {line('M24 16 C17 16 20 30 14 32 C20 34 17 48 24 48', solid, 4.5)}
      {line('M40 16 C47 16 44 30 50 32 C44 34 47 48 40 48', solid, 4.5)}
      <circle cx="32" cy="32" r="5" fill={deep} />
      <circle cx="32" cy="11" r="3.2" fill={deep} />
    </>
  ),

  // TypeScript: a value with its type tag.
  typescript: ({ soft, solid, deep, paper }) => (
    <>
      <rect x="6" y="28" width="30" height="26" rx="5" fill={soft} />
      <rect x="11" y="36" width="16" height="3.5" rx="1.75" fill={paper} />
      <rect x="11" y="43" width="10" height="3.5" rx="1.75" fill={paper} />
      {line('M30 30 L38 22', deep, 2.5)}
      <path d="M36 10 H54 A4 4 0 0 1 58 14 V28 A4 4 0 0 1 54 32 H36 L28 21 Z" fill={solid} strokeLinejoin="round" stroke={solid} strokeWidth="2" />
      <circle cx="37" cy="21" r="2.6" fill={paper} />
      <rect x="43" y="17" width="10" height="3.5" rx="1.75" fill={paper} />
      <rect x="43" y="23" width="6" height="3.5" rx="1.75" fill={paper} opacity="0.7" />
    </>
  ),

  // Go: two goroutines talking over a channel.
  go: ({ soft, solid, deep, paper }) => (
    <>
      <rect x="6" y="8" width="52" height="11" rx="5.5" fill={soft} />
      <rect x="6" y="45" width="52" height="11" rx="5.5" fill={soft} />
      <rect x="6" y="8" width="32" height="11" rx="5.5" fill={solid} />
      <rect x="6" y="45" width="44" height="11" rx="5.5" fill={solid} />
      <rect x="27" y="17" width="10" height="30" rx="5" fill={soft} />
      <rect x="28.5" y="23" width="7" height="7" rx="2" fill={deep} />
      {arrow(32, 32, 32, 42, deep, 3, 6)}
      <circle cx="32.5" cy="13.5" r="2.2" fill={paper} />
      <circle cx="44.5" cy="50.5" r="2.2" fill={paper} />
    </>
  ),

  // Rust: a gear, for systems work done safely.
  rust: ({ soft, solid, deep, paper }) => {
    const teeth: ReactNode[] = []
    for (let i = 0; i < 10; i++) teeth.push(<rect key={i} x="28.5" y="7" width="7" height="10" rx="2" fill={solid} transform={`rotate(${i * 36} 32 32)`} />)
    return (
      <>
        <circle cx="32" cy="32" r="24" fill={soft} opacity="0.5" />
        {teeth}
        <circle cx="32" cy="32" r="17" fill={solid} />
        <circle cx="32" cy="32" r="9" fill={deep} />
        <circle cx="32" cy="32" r="4" fill={paper} />
      </>
    )
  },

  // SQL: a table, one row selected.
  sql: ({ soft, solid, deep, paper }) => (
    <>
      <rect x="8" y="10" width="48" height="44" rx="6" fill={soft} />
      <path d="M14 10 H50 A6 6 0 0 1 56 16 V20 H8 V16 A6 6 0 0 1 14 10 Z" fill={solid} />
      <rect x="8" y="31" width="48" height="10" fill={deep} />
      {line('M24 20 V54 M40 20 V54', paper, 2)}
      {line('M8 30.5 H56 M8 41.5 H56', paper, 1.5)}
      <circle cx="16" cy="36" r="2.2" fill={paper} />
    </>
  ),

  /* ── Software, tools and systems ───────────────────────────────────── */

  // Git: a branch that leaves the main line and merges back.
  git: ({ soft, solid, deep, paper }) => (
    <>
      {line('M8 44 H56', soft, 4)}
      {line('M22 44 C22 30 26 22 34 22 H40 C48 22 50 30 50 44', deep, 4)}
      <circle cx="10" cy="44" r="5" fill={solid} />
      <circle cx="22" cy="44" r="5" fill={solid} />
      <circle cx="36" cy="44" r="5" fill={soft} />
      <circle cx="50" cy="44" r="6.5" fill={solid} />
      <circle cx="37" cy="22" r="5" fill={deep} />
      <circle cx="50" cy="44" r="2.4" fill={paper} />
    </>
  ),

  // Linux and the shell: a terminal with a prompt.
  'linux-shell': ({ soft, solid, deep, paper }) => (
    <>
      <rect x="6" y="10" width="52" height="44" rx="7" fill={solid} />
      <path d="M13 10 H51 A7 7 0 0 1 58 17 V19 H6 V17 A7 7 0 0 1 13 10 Z" fill={deep} />
      <circle cx="12" cy="14.5" r="1.6" fill={paper} />
      <circle cx="17" cy="14.5" r="1.6" fill={paper} />
      {line('M14 28 L21 33.5 L14 39', paper, 3.5)}
      <rect x="25" y="37" width="12" height="4" rx="2" fill={paper} />
      <rect x="14" y="46" width="26" height="3" rx="1.5" fill={soft} />
    </>
  ),

  // Competitive programming: the clock is running.
  cp: ({ soft, solid, deep, paper }) => (
    <>
      <rect x="28" y="5" width="8" height="6" rx="2" fill={deep} />
      {line('M47 15 L51 11', deep, 3.5)}
      <circle cx="32" cy="35" r="21" fill={solid} />
      <circle cx="32" cy="35" r="15.5" fill={paper} />
      <path d="M32 35 V19.5 A15.5 15.5 0 0 1 46.75 39.8 Z" fill={soft} />
      {line('M32 35 L42 27', deep, 3.5)}
      <circle cx="32" cy="35" r="3" fill={deep} />
    </>
  ),

  // Data science: a chart of the data and a share of it.
  'data-science': ({ soft, solid, deep, paper }) => (
    <>
      <rect x="6" y="38" width="8" height="18" rx="2.5" fill={soft} />
      <rect x="17" y="28" width="8" height="28" rx="2.5" fill={solid} />
      <rect x="28" y="44" width="8" height="12" rx="2.5" fill={soft} />
      <circle cx="45" cy="20" r="13" fill={soft} />
      <path d="M45 20 V7 A13 13 0 0 1 57.36 24.02 Z" fill={deep} />
      <path d="M45 20 L57.36 24.02 A13 13 0 0 1 36.5 29.9 Z" fill={solid} />
      <circle cx="45" cy="20" r="3" fill={paper} />
      {line('M40 44 L46 38 L51 42 L58 34', solid, 3)}
    </>
  ),

  // Object-oriented design: two classes inherit from a third.
  'oop-patterns': ({ soft, solid, deep, paper }) => (
    <>
      {line('M17 40 V34 H47 V40 M32 34 V27', soft, 3)}
      <rect x="20" y="7" width="24" height="16" rx="4" fill={solid} />
      <rect x="24" y="12" width="16" height="3" rx="1.5" fill={paper} />
      <path d="M32 23.5 L37 30 H27 Z" fill={paper} stroke={deep} strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="5" y="40" width="24" height="16" rx="4" fill={soft} />
      <rect x="35" y="40" width="24" height="16" rx="4" fill={deep} />
      <rect x="9" y="45" width="14" height="3" rx="1.5" fill={paper} />
      <rect x="39" y="45" width="14" height="3" rx="1.5" fill={paper} />
    </>
  ),

  // Software engineering and testing: a checklist of passing tests.
  'software-engineering': ({ soft, solid, deep, paper }) => (
    <>
      <rect x="12" y="10" width="40" height="48" rx="6" fill={solid} />
      <rect x="17" y="17" width="30" height="36" rx="3" fill={paper} />
      <rect x="24" y="6" width="16" height="8" rx="3" fill={deep} />
      {line('M21 25 L23.5 27.5 L28 23', deep, 2.5)}
      {line('M21 35 L23.5 37.5 L28 33', deep, 2.5)}
      <circle cx="24.5" cy="45" r="3" fill={soft} />
      <rect x="31" y="23.5" width="12" height="3" rx="1.5" fill={soft} />
      <rect x="31" y="33.5" width="10" height="3" rx="1.5" fill={soft} />
      <rect x="31" y="43.5" width="12" height="3" rx="1.5" fill={soft} />
    </>
  ),

  // APIs: a plug and its socket.
  'apis-microservices': ({ soft, solid, deep, paper }) => (
    <>
      {line('M24 32 C32 32 30 14 40 14 M24 32 H40 M24 32 C32 32 30 50 40 50', soft, 3)}
      {arrow(2, 32, 10, 32, deep, 3, 6)}
      <rect x="10" y="18" width="15" height="28" rx="5" fill={solid} />
      <rect x="14.5" y="25" width="6" height="3" rx="1.5" fill={paper} />
      <rect x="14.5" y="31" width="6" height="3" rx="1.5" fill={paper} />
      <rect x="14.5" y="37" width="6" height="3" rx="1.5" fill={paper} />
      <rect x="40" y="7" width="18" height="14" rx="4" fill={soft} />
      <rect x="40" y="25" width="18" height="14" rx="4" fill={deep} />
      <rect x="40" y="43" width="18" height="14" rx="4" fill={soft} />
      <circle cx="49" cy="32" r="2.4" fill={paper} />
    </>
  ),

  // Data engineering: a pipeline of records filling a store.
  'data-engineering': ({ soft, solid, deep, paper }) => (
    <>
      {line('M6 20 H24 C30 20 30 32 36 32 H40', soft, 8)}
      <rect x="8" y="17" width="6" height="6" rx="1.5" fill={deep} />
      <rect x="19" y="17" width="6" height="6" rx="1.5" fill={solid} />
      <rect x="31" y="29" width="6" height="6" rx="1.5" fill={deep} />
      <path d="M40 20 V50 A9 4 0 0 0 58 50 V20 Z" fill={solid} />
      <ellipse cx="49" cy="20" rx="9" ry="4" fill={deep} />
      {line('M40 32 A9 4 0 0 0 58 32', paper, 2)}
      {line('M40 41 A9 4 0 0 0 58 41', paper, 2)}
      <rect x="6" y="44" width="22" height="4" rx="2" fill={soft} />
      <rect x="6" y="51" width="14" height="4" rx="2" fill={soft} />
    </>
  ),

  // How Software Works: a request leaves the laptop, the answer comes back.
  engineering: ({ soft, solid, deep, paper }) => (
    <>
      <rect x="5" y="28" width="22" height="15" rx="3" fill={solid} />
      <rect x="8" y="31" width="16" height="9" rx="1.5" fill={paper} />
      <rect x="2" y="43" width="28" height="4" rx="2" fill={deep} />
      <rect x="40" y="18" width="20" height="10" rx="3" fill={soft} />
      <rect x="40" y="30" width="20" height="10" rx="3" fill={solid} />
      <rect x="40" y="42" width="20" height="10" rx="3" fill={soft} />
      <circle cx="45" cy="35" r="1.8" fill={paper} />
      {line('M16 24 C18 10 34 8 40 13', deep, 3)}
      {arrow(36, 10.5, 41, 14, deep, 3, 6)}
      {line('M44 56 C38 60 22 60 18 52', soft, 3)}
      {arrow(21, 56.5, 17.5, 50.5, soft, 3, 6)}
    </>
  ),

  // The cloud, and something going up to it.
  cloud: ({ soft, solid, deep, paper }) => (
    <>
      <path d="M38 22 A9 9 0 0 1 54 26 A7 7 0 0 1 52 40 H40 Z" fill={soft} />
      <path d="M16 48 A11 11 0 0 1 14 26.2 A15 15 0 0 1 42 22 A12 12 0 0 1 46 48 Z" fill={solid} />
      {line('M31 44 V30', paper, 4)}
      {line('M25 35 L31 29 L37 35', paper, 4)}
      <rect x="20" y="52" width="24" height="4" rx="2" fill={deep} />
    </>
  ),

  // DevOps: build, release, run, measure, round again.
  devops: ({ solid, deep }) => (
    <>
      {line('M32 32 C26 22 22 19 16 19 C9 19 5 25 5 32 C5 39 9 45 16 45 C22 45 26 42 32 32', solid, 6)}
      {line('M32 32 C38 22 42 19 48 19 C55 19 59 25 59 32 C59 39 55 45 48 45 C42 45 38 42 32 32', deep, 6)}
      {arrow(20, 19.2, 24, 20.5, solid, 1, 6)}
      {arrow(44, 44.8, 40, 43.5, deep, 1, 6)}
    </>
  ),

  // Docker and Kubernetes: shipping containers, stacked.
  containers: ({ soft, solid, deep, paper }) => (
    <>
      <rect x="6" y="38" width="25" height="17" rx="2.5" fill={soft} />
      <rect x="33" y="38" width="25" height="17" rx="2.5" fill={solid} />
      <rect x="19" y="19" width="26" height="17" rx="2.5" fill={deep} />
      {line('M12 42 V51 M18 42 V51 M24 42 V51', paper, 2)}
      {line('M39 42 V51 M45 42 V51 M51 42 V51', paper, 2)}
      {line('M25 23 V32 M31 23 V32 M37 23 V32', paper, 2)}
      {line('M28 9 L32 15 L36 9', soft, 2.5)}
      {line('M32 15 V19', soft, 2.5)}
    </>
  ),

  // Distributed systems: a ring of nodes, one of them the leader.
  'distributed-systems': ({ soft, solid, deep, paper }) => (
    <>
      <circle cx="32" cy="33" r="19" fill="none" stroke={soft} strokeWidth="3" />
      <circle cx="32" cy="14" r="7.5" fill={deep} />
      <circle cx="32" cy="14" r="2.6" fill={paper} />
      <circle cx="48.5" cy="23.5" r="5.5" fill={solid} />
      <circle cx="48.5" cy="42.5" r="5.5" fill={solid} />
      <circle cx="32" cy="52" r="5.5" fill={solid} />
      <circle cx="15.5" cy="42.5" r="5.5" fill={solid} />
      <circle cx="15.5" cy="23.5" r="5.5" fill={solid} />
      {line('M32 22 V32 M32 32 L42 38 M32 32 L22 38', soft, 2)}
      <circle cx="32" cy="32" r="3" fill={deep} />
    </>
  ),

  // Parallel and concurrent programming: fork, run side by side, join.
  'parallel-programming': ({ soft, solid, deep }) => (
    <>
      {line('M8 32 C14 32 14 16 20 16 M8 32 H20 M8 32 C14 32 14 48 20 48', soft, 2.5)}
      {line('M44 16 C50 16 50 32 56 32 M50 32 H56 M38 48 C50 48 50 32 56 32', soft, 2.5)}
      <rect x="18" y="11" width="28" height="10" rx="5" fill={solid} />
      <rect x="18" y="27" width="34" height="10" rx="5" fill={deep} />
      <rect x="18" y="43" width="22" height="10" rx="5" fill={solid} opacity="0.75" />
      <circle cx="7" cy="32" r="4.5" fill={deep} />
      <circle cx="57" cy="32" r="4.5" fill={deep} />
    </>
  ),

  // Complexity: how fast each kind of cost grows.
  complexity: ({ soft, solid, deep }) => (
    <>
      {line('M8 6 V56 H58', soft, 2.5)}
      {line('M8 56 L56 44', soft, 3)}
      {line('M8 56 C24 50 40 38 56 26', solid, 3.5)}
      {line('M8 56 C24 55 34 44 40 8', deep, 3.5)}
      <circle cx="40" cy="8" r="3.5" fill={deep} />
      <circle cx="56" cy="26" r="3.5" fill={solid} />
    </>
  ),

  // Embedded systems and IoT: a chip that talks over the air.
  'embedded-iot': ({ soft, solid, deep, paper }) => (
    <>
      {[29, 37, 45].map((y) => (
        <g key={y}>
          <rect x="7" y={y - 1.5} width="7" height="3" rx="1.5" fill={soft} />
          <rect x="40" y={y - 1.5} width="7" height="3" rx="1.5" fill={soft} />
        </g>
      ))}
      {[19, 27, 35].map((x) => <rect key={x} x={x - 1.5} y="52" width="3" height="6" rx="1.5" fill={soft} />)}
      <rect x="12" y="23" width="30" height="30" rx="5" fill={solid} />
      <rect x="20" y="31" width="14" height="14" rx="2.5" fill={paper} />
      <rect x="24" y="35" width="6" height="6" rx="1.5" fill={deep} />
      {line('M47 12 A7 7 0 0 1 54 19', deep, 3)}
      {line('M47 5 A14 14 0 0 1 61 19', deep, 3)}
      <circle cx="47" cy="19" r="3.2" fill={deep} />
    </>
  ),

  // Backend frameworks: a stack of servers answering routes.
  'backend-frameworks': ({ soft, solid, deep, paper }) => (
    <>
      <rect x="10" y="8" width="44" height="13" rx="4" fill={soft} />
      <rect x="10" y="25" width="44" height="13" rx="4" fill={solid} />
      <rect x="10" y="42" width="44" height="13" rx="4" fill={deep} />
      {[14.5, 31.5, 48.5].map((y) => (
        <g key={y}>
          <circle cx="17" cy={y} r="2.2" fill={paper} />
          <rect x="34" y={y - 1.5} width="14" height="3" rx="1.5" fill={paper} opacity="0.85" />
        </g>
      ))}
    </>
  ),

  // Frontend frameworks: components inside components.
  'frontend-frameworks': ({ soft, solid, deep, paper }) => (
    <>
      <rect x="6" y="8" width="52" height="48" rx="7" fill={soft} />
      <rect x="11" y="13" width="42" height="7" rx="3.5" fill={paper} />
      <rect x="11" y="25" width="20" height="26" rx="4" fill={solid} />
      <rect x="35" y="25" width="18" height="12" rx="4" fill={solid} />
      <rect x="35" y="40" width="18" height="11" rx="4" fill={deep} />
      <rect x="15" y="30" width="12" height="7" rx="2.5" fill={deep} />
      <rect x="15" y="41" width="8" height="5" rx="2.5" fill={paper} opacity="0.8" />
    </>
  ),

  // The web: a browser window and a page laid out inside it.
  web: ({ soft, solid, deep, paper }) => (
    <>
      <rect x="5" y="10" width="54" height="44" rx="7" fill={soft} />
      <path d="M12 10 H52 A7 7 0 0 1 59 17 V21 H5 V17 A7 7 0 0 1 12 10 Z" fill={solid} />
      <circle cx="11" cy="15.5" r="1.7" fill={paper} />
      <circle cx="16" cy="15.5" r="1.7" fill={paper} />
      <rect x="22" y="13.5" width="30" height="4" rx="2" fill={paper} />
      <rect x="10" y="26" width="44" height="11" rx="3" fill={deep} />
      <rect x="10" y="41" width="20" height="8" rx="3" fill={paper} />
      <rect x="34" y="41" width="20" height="8" rx="3" fill={solid} />
    </>
  ),

  // UI/UX: a layout being designed, a cursor at work.
  'ui-ux': ({ soft, solid, deep, paper }) => (
    <>
      <rect x="6" y="6" width="40" height="44" rx="6" fill={soft} />
      <rect x="11" y="11" width="30" height="16" rx="3" fill={paper} />
      <rect x="11" y="32" width="22" height="4" rx="2" fill={solid} opacity="0.7" />
      <rect x="11" y="40" width="14" height="4" rx="2" fill={solid} opacity="0.5" />
      <rect x="11" y="11" width="30" height="16" rx="3" fill="none" stroke={solid} strokeWidth="2" />
      <rect x="8.5" y="8.5" width="5" height="5" rx="1" fill={solid} />
      <rect x="38.5" y="8.5" width="5" height="5" rx="1" fill={solid} />
      <rect x="8.5" y="24.5" width="5" height="5" rx="1" fill={solid} />
      <rect x="38.5" y="24.5" width="5" height="5" rx="1" fill={solid} />
      <path d="M38 32 L56 41 L48 43.5 L52.5 52 L48.5 54 L44 45.5 L38 51 Z" fill={deep} strokeLinejoin="round" stroke={deep} strokeWidth="1.5" />
    </>
  ),

  // App development: one app on a tablet and a phone.
  app: ({ soft, solid, deep, paper }) => (
    <>
      <rect x="4" y="12" width="40" height="30" rx="5" fill={soft} />
      <rect x="9" y="17" width="30" height="20" rx="2" fill={paper} opacity="0.7" />
      <rect x="36" y="20" width="22" height="38" rx="5" fill={solid} />
      <rect x="39" y="25" width="16" height="27" rx="2" fill={paper} />
      <rect x="41.5" y="28" width="5" height="5" rx="1.5" fill={deep} />
      <rect x="48" y="28" width="5" height="5" rx="1.5" fill={soft} />
      <rect x="41.5" y="35" width="5" height="5" rx="1.5" fill={soft} />
      <rect x="48" y="35" width="5" height="5" rx="1.5" fill={deep} />
      <rect x="12" y="20" width="12" height="7" rx="2" fill={solid} opacity="0.7" />
    </>
  ),

  // Android: a phone with the back, home and recents keys.
  android: ({ soft, solid, deep, paper }) => (
    <>
      <rect x="16" y="5" width="32" height="54" rx="7" fill={solid} />
      <rect x="20" y="10" width="24" height="37" rx="3" fill={paper} />
      <rect x="23" y="14" width="18" height="10" rx="3" fill={soft} />
      <rect x="23" y="28" width="18" height="4" rx="2" fill={soft} />
      <rect x="23" y="35" width="12" height="4" rx="2" fill={soft} />
      <circle cx="37" cy="41" r="4" fill={deep} />
      <path d="M22.5 53 L27 50.2 V55.8 Z" fill={paper} strokeLinejoin="round" stroke={paper} strokeWidth="1" />
      <circle cx="32" cy="53" r="2.6" fill={paper} />
      <rect x="37" y="50.6" width="4.8" height="4.8" rx="1" fill={paper} />
    </>
  ),

  // iOS: a phone with its island and a grid of apps.
  ios: ({ soft, solid, deep, paper }) => {
    const apps: ReactNode[] = []
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) apps.push(<rect key={`${r}-${c}`} x={22 + c * 7} y={20 + r * 7} width="5.5" height="5.5" rx="1.8" fill={(r + c) % 3 === 0 ? deep : soft} />)
    return (
      <>
        <rect x="15" y="5" width="34" height="54" rx="9" fill={solid} />
        <rect x="18.5" y="8.5" width="27" height="47" rx="6" fill={paper} />
        <rect x="27" y="11.5" width="10" height="4" rx="2" fill={solid} />
        {apps}
        <rect x="22" y="44" width="20" height="5.5" rx="2" fill={soft} />
        <rect x="26" y="52" width="12" height="2" rx="1" fill={solid} />
      </>
    )
  },

  // Game development: a controller.
  'game-dev': ({ soft, solid, deep, paper }) => (
    <>
      <path d="M16 20 H48 A11 11 0 0 1 59 31 L59.5 42 A7.5 7.5 0 0 1 46.5 46.5 L42 41 H22 L17.5 46.5 A7.5 7.5 0 0 1 4.5 42 L5 31 A11 11 0 0 1 16 20 Z" fill={solid} />
      <path d="M17 26 V36 M12 31 H22" stroke={paper} strokeWidth="4" strokeLinecap="round" />
      <circle cx="44" cy="27.5" r="3" fill={deep} />
      <circle cx="50" cy="33.5" r="3" fill={deep} />
      <circle cx="38" cy="33.5" r="3" fill={paper} />
      <circle cx="44" cy="39.5" r="3" fill={paper} />
      <rect x="27" y="14" width="10" height="4" rx="2" fill={soft} />
    </>
  ),

  // Computer graphics: a lit cube, one face for each tone.
  'computer-graphics': ({ soft, solid, deep, paper }) => (
    <>
      <path d="M32 8 L53 20 L32 32 L11 20 Z" fill={soft} strokeLinejoin="round" stroke={soft} strokeWidth="1.5" />
      <path d="M11 20 L32 32 V57 L11 45 Z" fill={solid} strokeLinejoin="round" stroke={solid} strokeWidth="1.5" />
      <path d="M53 20 L32 32 V57 L53 45 Z" fill={deep} strokeLinejoin="round" stroke={deep} strokeWidth="1.5" />
      {line('M32 32 V57 M11 20 L32 32 L53 20', paper, 1.5)}
      {sparkle(52, 8, 5, deep)}
    </>
  ),

  // Quantum computing: a qubit on the Bloch sphere.
  'quantum-computing': ({ soft, solid, deep, paper }) => (
    <>
      <circle cx="32" cy="32" r="23" fill={soft} />
      <circle cx="32" cy="32" r="23" fill="none" stroke={solid} strokeWidth="3" />
      <ellipse cx="32" cy="32" rx="23" ry="8" fill="none" stroke={solid} strokeWidth="2" strokeDasharray="3 4" />
      {line('M32 9 V55', paper, 2)}
      {arrow(32, 32, 45, 16, deep, 3.5, 7)}
      <circle cx="32" cy="32" r="3.5" fill={deep} />
    </>
  ),

  // Cybersecurity: a shield.
  cybersecurity: ({ solid, deep, paper }) => (
    <>
      <path d="M32 6 L53 14 V30 C53 44 44 53 32 58 C20 53 11 44 11 30 V14 Z" fill={solid} strokeLinejoin="round" stroke={solid} strokeWidth="2" />
      <path d="M32 6 L53 14 V30 C53 44 44 53 32 58 Z" fill={deep} opacity="0.45" />
      {line('M22 32 L29 39 L43 24', paper, 5)}
    </>
  ),

  // Cryptography: a lock over scrambled bits.
  cryptography: ({ soft, solid, deep, paper }) => (
    <>
      <path d="M20 30 V22 A12 12 0 0 1 44 22 V30" fill="none" stroke={deep} strokeWidth="5.5" strokeLinecap="round" />
      <rect x="12" y="28" width="40" height="30" rx="7" fill={solid} />
      <circle cx="32" cy="40" r="4.5" fill={paper} />
      <rect x="30" y="41" width="4" height="9" rx="2" fill={paper} />
      {[16, 22, 42, 48].map((x, i) => <rect key={x} x={x - 1.5} y={i % 2 ? 34 : 48} width="3" height={i % 2 ? 7 : 5} rx="1.5" fill={soft} />)}
    </>
  ),

  // Blockchain: blocks, each linked to the one before.
  blockchain: ({ soft, solid, deep, paper }) => (
    <>
      <rect x="3" y="21" width="18" height="22" rx="4" fill={soft} />
      <rect x="23" y="21" width="18" height="22" rx="4" fill={solid} />
      <rect x="43" y="21" width="18" height="22" rx="4" fill={deep} />
      {[7, 27, 47].map((x) => (
        <g key={x}>
          <rect x={x} y="26" width="10" height="3" rx="1.5" fill={paper} />
          <rect x={x} y="32" width="6" height="3" rx="1.5" fill={paper} opacity="0.75" />
        </g>
      ))}
      {[17, 37].map((x) => <rect key={x} x={x} y="28" width="10" height="8" rx="4" fill="none" stroke={paper} strokeWidth="5" />)}
      {[17, 37].map((x) => <rect key={x} x={x} y="28" width="10" height="8" rx="4" fill="none" stroke={deep} strokeWidth="2.6" />)}
      <rect x="23" y="49" width="18" height="4" rx="2" fill={soft} />
    </>
  ),

  /* ── AI and data ───────────────────────────────────────────────────── */

  // Artificial intelligence: an idea made of connections.
  ai: ({ soft, solid, deep, paper }) => (
    <>
      <circle cx="32" cy="26" r="19" fill={solid} />
      <path d="M24 42 H40 V47 H24 Z" fill={solid} />
      <rect x="23" y="49" width="18" height="4" rx="2" fill={deep} />
      <rect x="26" y="55" width="12" height="4" rx="2" fill={soft} />
      {line('M24 30 L32 18 L40 30 L24 30 M32 18 V38', paper, 2.2)}
      <circle cx="32" cy="18" r="3.5" fill={deep} />
      <circle cx="24" cy="30" r="3" fill={paper} />
      <circle cx="40" cy="30" r="3" fill={paper} />
      <circle cx="32" cy="38" r="2.6" fill={paper} />
    </>
  ),

  // Machine learning: two groups and the line a model learns between them.
  ml: ({ soft, solid, deep }) => (
    <>
      {line('M6 18 L58 48', soft, 11)}
      {line('M6 18 L58 48', deep, 2.5)}
      {[[12, 38], [19, 46], [24, 36], [14, 52], [28, 50], [9, 30]].map(([x, y]) => <circle key={`a${x}${y}`} cx={x} cy={y} r="3.6" fill={solid} />)}
      {[[38, 14], [46, 22], [52, 12], [44, 9], [56, 30], [34, 8]].map(([x, y]) => <rect key={`b${x}${y}`} x={x - 3.2} y={y - 3.2} width="6.4" height="6.4" rx="1.5" fill={deep} />)}
    </>
  ),

  // Deep learning: layers of a neural network, one path lit.
  deep: ({ soft, solid, deep, paper }) => {
    const L1 = [20, 32, 44]
    const L2 = [12, 25, 38, 51]
    const L3 = [25, 39]
    const edges: string[] = []
    for (const a of L1) for (const b of L2) edges.push(`M12 ${a} L32 ${b}`)
    for (const a of L2) for (const b of L3) edges.push(`M32 ${a} L52 ${b}`)
    return (
      <>
        {line(edges.join(' '), soft, 1.4)}
        {line('M12 32 L32 25 L52 39', deep, 3)}
        {L1.map((y) => <circle key={`i${y}`} cx="12" cy={y} r="4.6" fill={solid} />)}
        {L2.map((y) => <circle key={`h${y}`} cx="32" cy={y} r="4.6" fill={y === 25 ? deep : solid} opacity={y === 25 ? 1 : 0.75} />)}
        {L3.map((y) => <circle key={`o${y}`} cx="52" cy={y} r="5.2" fill={y === 39 ? deep : solid} />)}
        <circle cx="52" cy="39" r="2" fill={paper} />
      </>
    )
  },

  // Natural language: a sentence split into tokens.
  nlp: ({ soft, solid, deep, paper }) => (
    <>
      <path d="M38 6 H54 A5 5 0 0 1 59 11 V21 A5 5 0 0 1 54 26 H52 L52 31 L46 26 H38 A5 5 0 0 1 33 21 V11 A5 5 0 0 1 38 6 Z" fill={soft} />
      <path d="M12 16 H42 A7 7 0 0 1 49 23 V43 A7 7 0 0 1 42 50 H22 L13 58 V50 H12 A7 7 0 0 1 5 43 V23 A7 7 0 0 1 12 16 Z" fill={solid} />
      <rect x="11" y="24" width="12" height="7" rx="3" fill={paper} />
      <rect x="25" y="24" width="8" height="7" rx="3" fill={deep} />
      <rect x="35" y="24" width="8" height="7" rx="3" fill={paper} />
      <rect x="11" y="35" width="8" height="7" rx="3" fill={paper} />
      <rect x="21" y="35" width="14" height="7" rx="3" fill={paper} />
    </>
  ),

  // Computer vision: an eye and the box around what it found.
  'computer-vision': ({ soft, solid, deep, paper }) => (
    <>
      {line('M6 16 V8 H14 M50 8 H58 V16 M58 48 V56 H50 M14 56 H6 V48', soft, 3)}
      <path d="M9 32 Q32 8 55 32 Q32 56 9 32 Z" fill={solid} />
      <circle cx="32" cy="32" r="10" fill={deep} />
      <circle cx="32" cy="32" r="4" fill={paper} />
      <circle cx="35.5" cy="28.5" r="2" fill={paper} opacity="0.85" />
    </>
  ),

  // Reinforcement learning: an agent finds its way to the reward.
  'reinforcement-learning': ({ soft, solid, deep }) => {
    const cells: ReactNode[] = []
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) cells.push(<rect key={`${r}-${c}`} x={6 + c * 13.5} y={6 + r * 13.5} width="11.5" height="11.5" rx="3" fill={soft} opacity={(r === 1 && c === 2) || (r === 2 && c === 0) ? 1 : 0.55} />)
    return (
      <>
        {cells}
        {line('M11.75 52.25 H25.25 V25.25 H52.25 V11.75', deep, 3)}
        <circle cx="11.75" cy="52.25" r="4.5" fill={solid} />
        {star(52.25, 11.75, 7, deep)}
      </>
    )
  },

  // Generative AI: text appearing, with the spark that writes it.
  'genai-llms': ({ soft, solid, deep }) => (
    <>
      {sparkle(24, 24, 17, solid)}
      {sparkle(49, 12, 7, deep)}
      <rect x="30" y="42" width="26" height="5" rx="2.5" fill={soft} />
      <rect x="8" y="51" width="36" height="5" rx="2.5" fill={soft} />
      <rect x="46" y="51" width="10" height="5" rx="2.5" fill={deep} />
    </>
  ),

  // MLOps: a model trained, shipped and watched, round and round.
  mlops: ({ soft, solid, deep, paper }) => (
    <>
      {line('M14 26 A19 19 0 0 1 46 16', solid, 4.5)}
      {arrow(42, 13, 49, 19.5, solid, 1, 8)}
      {line('M50 38 A19 19 0 0 1 18 48', deep, 4.5)}
      {arrow(22, 51, 15, 44.5, deep, 1, 8)}
      <rect x="22" y="22" width="20" height="20" rx="5" fill={soft} />
      <circle cx="27.5" cy="32" r="2.4" fill={paper} />
      <circle cx="36.5" cy="27" r="2.4" fill={deep} />
      <circle cx="36.5" cy="37" r="2.4" fill={paper} />
      {line('M27.5 32 L36.5 27 M27.5 32 L36.5 37', paper, 1.5)}
    </>
  ),

  // Robotics: an arm reaching for a block.
  robotics: ({ soft, solid, deep, paper }) => (
    <>
      <rect x="40" y="44" width="14" height="12" rx="3" fill={soft} />
      <rect x="6" y="50" width="26" height="7" rx="3" fill={deep} />
      {line('M19 48 L27 24 L46 28', solid, 7)}
      <circle cx="19" cy="47" r="5.5" fill={deep} />
      <circle cx="27" cy="24" r="5" fill={deep} />
      <circle cx="27" cy="24" r="2" fill={paper} />
      {line('M46 28 L50 33 M46 28 L43 34', deep, 3)}
      <circle cx="19" cy="47" r="2" fill={paper} />
    </>
  ),

  // Information retrieval: a search over a ranked list.
  'information-retrieval': ({ soft, solid, deep, paper }) => (
    <>
      <rect x="6" y="10" width="34" height="9" rx="3" fill={solid} />
      <rect x="6" y="23" width="34" height="9" rx="3" fill={soft} />
      <rect x="6" y="36" width="34" height="9" rx="3" fill={soft} opacity="0.7" />
      <rect x="6" y="49" width="24" height="9" rx="3" fill={soft} opacity="0.45" />
      <rect x="10" y="13" width="3.5" height="3.5" rx="1" fill={paper} />
      <circle cx="44" cy="34" r="10" fill={paper} opacity="0.55" />
      <circle cx="44" cy="34" r="10" fill="none" stroke={deep} strokeWidth="4.5" />
      {line('M51.5 41.5 L58 48', deep, 5.5)}
    </>
  ),

  /* ── GATE-only rows ─────────────────────────────────────────────────── */

  // Questions from papers no longer in the syllabus: a stack of old papers.
  legacy: ({ soft, solid, deep, paper }) => (
    <>
      <rect x="18" y="6" width="32" height="40" rx="4" fill={soft} transform="rotate(8 34 26)" />
      <rect x="14" y="12" width="32" height="42" rx="4" fill={solid} />
      <rect x="19" y="19" width="18" height="3.5" rx="1.75" fill={paper} />
      <rect x="19" y="27" width="22" height="3" rx="1.5" fill={paper} opacity="0.8" />
      <rect x="19" y="34" width="16" height="3" rx="1.5" fill={paper} opacity="0.8" />
      <circle cx="38" cy="46" r="5" fill={deep} />
      <circle cx="38" cy="46" r="2" fill={paper} />
    </>
  ),
}

/**
 * Other ids that mean one of the subjects above: GATE's own subject ids
 * (pds, db, pdsa, dbw) and the Courses ids that differ from them.
 */
export const ALIASES: Record<string, string> = {
  pds: 'c',
  pdsa: 'dsa',
  db: 'dbms',
  dbw: 'dbms',
}
