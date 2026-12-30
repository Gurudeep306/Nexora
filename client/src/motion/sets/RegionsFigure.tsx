/* Circles that overlap. An expression lights its regions part by part; two expressions are laid over each other, and numbers dragged into the circles make real sets. */
import { useId, useMemo, useRef, useState, type PointerEvent } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Own, Pick } from '../logic/kit.tsx'
import { compare, inside, lettersOf, partsOf, place, readSet, setText, wordsOf } from './rules/expr.ts'
import { codeOf, type RegionItem, type SetsOf } from './spec.ts'

const [W, R] = [340, 78]
const TALL: Record<number, number> = { 2: 226, 3: 300 }
const ROUND = { 2: [[122, 108], [218, 108]], 3: [[126, 106], [214, 106], [170, 184]] } as Record<number, number[][]>
/** The middle of each region, where its numbers gather. */
const MID: Record<number, number[][]> = {
  2: [[32, 204], [88, 108], [252, 108], [170, 108]],
  3: [[32, 268], [92, 84], [248, 84], [170, 76], [170, 226], [122, 156], [218, 156], [170, 130]],
}
const SIGNS = ['∪', '∩', '−', 'Δ', '′', '∅', '=']
const spread = (n: number, i: number): [number, number] => (n < 2 ? [0, 0] : n === 2 ? [i * 24 - 12, 0] : n === 3 ? [[0, -13], [-13, 9], [13, 9]][i] as [number, number] : [Math.cos((i / n) * 2 * Math.PI - Math.PI / 2) * 21, Math.sin((i / n) * 2 * Math.PI - Math.PI / 2) * 21])
const START = ['A', 'AB', 'B', 'C', 'ABC']

export function readSides(text: string): RegionItem {
  const sides = text.split('=')
  if (sides.length > 2) throw new Error('One = is enough.')
  const [left, right] = sides.map((t) => setText(readSet(t)))
  return { name: '', left, right }
}

export function RegionsFigure({ spec }: { spec: SetsOf<'regions'> }) {
  const id = useId()
  const svg = useRef<SVGSVGElement>(null)
  const [touched, setTouched] = useState(false)
  const [which, setWhich] = useState(0)
  const [own, setOwn] = useState<RegionItem | null>(null)
  const item = own ?? spec.items[which]
  const { left, right, sets } = useMemo(() => {
    const [left, right] = [readSet(item.left), item.right ? readSet(item.right) : null]
    return { left, right, sets: [left, right].some((e) => e && lettersOf(e).includes('C')) || item.put?.some((p) => p.includes('C')) ? 3 : 2 }
  }, [item])
  const H = TALL[sets]
  const begin = (i: RegionItem, n: number) => (i.put ?? START.filter((p) => n === 3 || !p.includes('C'))).map(codeOf)
  const [at, setAt] = useState(() => begin(item, sets))
  const [drag, setDrag] = useState<{ i: number; x: number; y: number; far: boolean; from: [number, number] } | null>(null)
  const lines = useMemo(() => [
    ...partsOf(left).map((e) => ({ e, side: 'left' as const })),
    ...(right ? [...partsOf(right).map((e) => ({ e, side: 'right' as const })), { e: null, side: 'both' as const }] : []),
  ], [left, right])
  const [line, setLine] = useState(0)
  const now = lines[Math.min(line, lines.length - 1)]
  const diff = right && compare(left, right, sets)
  const box = usePlay(touched, 2300, () => {
    if (line < lines.length - 1) setLine(line + 1)
    else { const n = (which + 1) % spec.items.length; pick(n) }
  })
  const pick = (i: number) => {
    const it = spec.items[i]
    const n = [it.left, it.right].some((t) => t && lettersOf(readSet(t)).includes('C')) || it.put?.some((p) => p.includes('C')) ? 3 : 2
    setOwn(null); setWhich(i); setLine(0); setAt(begin(it, n)); setDrag(null)
  }
  const mine = (f: () => void) => { setTouched(true); f() }
  const members = (e: Parameters<typeof inside>[0]) => { const l = at.flatMap((r, i) => (inside(e, r) ? [i + 1] : [])); return l.length ? `{${l.join(', ')}}` : '∅' }
  const tone = (r: number) => (now.e ? (inside(now.e, r) ? 'on' : undefined) : inside(left, r) !== inside(right!, r) ? 'bad' : inside(left, r) ? 'on' : undefined)
  const regions = Array.from({ length: 2 ** sets }, (_, r) => r)

  const point = (e: PointerEvent) => { const m = svg.current!.getScreenCTM()!.inverse(); return [e.clientX * m.a + m.e, e.clientY * m.d + m.f] as [number, number] }
  const under = ([x, y]: [number, number]) => ROUND[sets].reduce((c, [cx, cy], i) => c + (Math.hypot(x - cx, y - cy) < R ? 2 ** i : 0), 0)
  const put = (i: number, r: number) => setAt((l) => l.map((x, k) => (k === i ? r : x)))
  const [held, setHeld] = useState<number | null>(null)

  const [A, B] = right ? [members(left), members(right)] : ['', '']
  const L = setText(left)
  const Rt = right ? setText(right) : ''
  const words = (l: number[]) => l.map((r) => place(r, sets)).join('; ')
  const says = held !== null ? { title: `${held + 1} is ${place(at[held], sets)}.`, text: right ? `Now ${L} is ${A} and ${Rt} is ${B}.` : `Now ${L} is ${members(left)}.` }
    : now.e ? { title: `${setText(now.e)}:`, text: `${wordsOf(now.e)}. With these numbers it is ${members(now.e)}.` }
      : diff!.same ? { title: 'They are equal, always.', text: 'Both sides light the same regions. Drag the numbers wherever you like: the two sets stay the same.' }
        : { title: A === B ? 'Equal for these numbers, but not always.' : 'They are not equal.', text: `${diff!.left.length && diff!.right.length ? 'Each side has a region that the other lacks' : diff!.left.length ? `${Rt} always lies inside ${L}, but ${L} can hold more` : `${L} always lies inside ${Rt}, but ${Rt} can hold more`}. Red: ${words([...diff!.left, ...diff!.right])}. ${A === B ? 'Drag a number there.' : 'A number there is the proof.'}` }
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={right ? <><span>Regions where the sides differ: {diff!.left.length + diff!.right.length} of {2 ** sets}</span>{diff!.same && <span data-good>An identity</span>}</> : undefined}
      top={<>
        <Pick label="Sets" names={spec.items.map((i) => i.name)} now={own ? -1 : which} onPick={(i) => mine(() => { pick(i); setHeld(null) })} />
        <Own hint="Your own: A − B = A ∩ B′" label="Your own sets, or two sides with = between them" keys={SIGNS} use={(t) => { const it = readSides(t); mine(() => { setOwn(it); setLine(0); setHeld(null); setAt(begin(it, [it.left, it.right].some((s) => s?.includes('C')) ? 3 : 2)) }) }} />
      </>}>
      <Desk box={box} two>
        <svg ref={svg} className="dz-venn" viewBox={`0 0 ${W} ${H}`} role="group" aria-label={`${sets} sets as circles, with ${at.length} numbers`}
          onPointerMove={(e) => { if (!drag) return; const p = point(e); setDrag({ ...drag, x: p[0], y: p[1], far: drag.far || Math.hypot(p[0] - drag.from[0], p[1] - drag.from[1]) > 5 }) }}
          onPointerUp={(e) => { if (!drag) return; const i = drag.i; const far = drag.far; const r = under(point(e)); setDrag(null); mine(() => { setHeld(i); if (far) put(i, r) }) }} onPointerCancel={() => setDrag(null)}>
          <defs>
            {ROUND[sets].map(([x, y], i) => [
              <clipPath key={`i${i}`} id={`${id}i${i}`}><circle cx={x} cy={y} r={R} /></clipPath>,
              <clipPath key={`o${i}`} id={`${id}o${i}`}><path clipRule="evenodd" d={`M0 0H${W}V${H}H0ZM${x - R} ${y}a${R} ${R} 0 1 0 ${2 * R} 0a${R} ${R} 0 1 0 ${-2 * R} 0Z`} /></clipPath>,
            ])}
          </defs>
          {regions.map((r) => ROUND[sets].reduce((kid, _, i) => <g clipPath={`url(#${id}${r & (1 << i) ? 'i' : 'o'}${i})`}>{kid}</g>, <rect className="dz-region" data-tone={tone(r)} x={3} y={3} width={W - 6} height={H - 6} rx={12} />)).map((g, r) => <g key={r} onClick={() => { if (held !== null) mine(() => put(held, r)) }}>{g}</g>)}
          <rect className="dz-all" x={3} y={3} width={W - 6} height={H - 6} rx={12} />
          {ROUND[sets].map(([x, y], i) => <circle key={i} className="dz-round" cx={x} cy={y} r={R} />)}
          {ROUND[sets].map(([x, y], i) => { const [lx, ly] = i === 2 ? [x + 70, y + 62] : sets === 2 ? [x + (i ? 62 : -62), y - 68] : [x + (i ? 68 : -68), y - 62]; return <text key={i} className="dz-name" x={lx} y={ly}>{'ABC'[i]}</text> })}
          {at.map((r, i) => {
            const mates = at.flatMap((q, k) => (q === r ? [k] : []))
            const [dx, dy] = spread(mates.length, mates.indexOf(i))
            const [mx, my] = MID[sets][r]
            const [x, y] = drag?.i === i && drag.far ? [drag.x, drag.y] : r === 0 && mates.length > 1 ? [mx + mates.indexOf(i) * 26, my] : [mx + dx, my + dy]
            return (
              <g key={i} className="dz-chip" data-held={held === i || undefined} data-drag={drag?.i === i || undefined} role="button" tabIndex={0} aria-label={`${i + 1}, ${place(r, sets)}. Enter moves it on.`} style={{ translate: `${x}px ${y}px` }}
                onPointerDown={(e) => { e.preventDefault(); svg.current!.setPointerCapture(e.pointerId); const p = point(e); setTouched(true); setDrag({ i, x: p[0], y: p[1], far: false, from: p }) }}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mine(() => { setHeld(i); put(i, (r + 1) % 2 ** sets) }) } }}>
                <circle className="dz-touch" r={20} /><circle r={11.5} /><text>{i + 1}</text>
              </g>
            )
          })}
        </svg>
        <div className="lg-side">
          <div className="lg-list">
            {lines.map((l, i) => {
              const whole = l.e && (l.e === left || l.e === right || setText(l.e) === (l.side === 'left' ? L : Rt))
              return (
                <button key={i} type="button" className="lg-line dz-line" data-last={whole || !l.e || undefined} data-first={(l.side === 'right' && lines[i - 1]?.side === 'left') || !l.e || undefined} aria-pressed={held === null && now === l} onClick={() => mine(() => { setLine(i); setHeld(null) })}>
                  <span>{l.e ? setText(l.e) : `Are they equal?`}</span>
                  <b data-bad={!l.e && A !== B ? '' : undefined}>{l.e ? members(l.e) : A === B ? 'yes, here' : 'no'}</b>
                </button>
              )
            })}
          </div>
          <div className="lg-note">Drag a number, or tap it and then tap a region.</div>
        </div>
      </Desk>
    </Shell>
  )
}
