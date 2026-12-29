/* One cell of a memory chip, opened: six transistors, or one transistor and a capacitor. What happens in it is in bench.ts. */
import type { CellFrame, CellKind } from './bench.ts'

const level = (v: number) => (v > 0.9 ? '1' : v < 0.1 ? '0' : 'half')
const pct = (v: number) => `${Math.round(v * 100)}%`

/** A transistor as a switch: closed it is one bar from end to end, open it has a gap. */
function Mos({ x, y, on, p, gate, flat }: { x: number; y: number; on: boolean; p?: boolean; gate: 1 | -1; flat?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})${flat ? ' rotate(90)' : ''}`} className="cel-mos" data-on={on || undefined}>
      <rect x="-9" y="-15" width="18" height="30" rx="4" className="cel-body" />
      <path d={on ? 'M0 -15V15' : 'M0 -15V-7M0 7V15'} className="cel-way" />
      <path d={`M${gate * 9} -8V8`} className="cel-gate" />
      {p && <circle cx={gate * 13} cy="0" r="3" className="cel-bubble" />}
    </g>
  )
}

export function CellInside({ kind, f }: { kind: CellKind; f: CellFrame }) {
  const L = level(f.line), R = level(f.other)
  const word = f.word ? '1' : '0'
  const q = f.held >= 0.5 ? 1 : 0
  if (kind === 'dram') {
    const tall = 74
    return (
      <svg className="cel" viewBox="0 0 300 236" role="img" aria-label={`A DRAM cell: the capacitor is ${pct(f.held)} full, the word line is ${word}, the bit line is at ${pct(f.line)}`}>
        <path d="M14 26H286" className="cel-wire" data-v={word} data-thick /><text x="286" y="17" className="cel-end">word line {word}</text>
        <path d="M44 44V190" className="cel-wire" data-v={L} data-thick /><text x="14" y="228">bit line {pct(f.line)}</text>
        <path d="M22 194h44l-22 18z" className="cel-amp" data-on={(f.word === 1 && L !== 'half') || undefined} />
        <text x="74" y="208" className="cel-soft">sense amplifier</text>
        <path d="M44 100H103" className="cel-wire" data-v={L} /><path d="M118 26V91" className="cel-wire" data-v={word} />
        <Mos x={118} y={100} on={f.word === 1} gate={-1} flat />
        <path d="M133 100H206V112" className="cel-wire" data-v={level(f.held)} />
        <rect x="168" y="112" width="76" height={tall} rx="6" className="cel-tank" />
        <rect x="171" y={115 + (tall - 6) * (1 - f.held)} width="70" height={(tall - 6) * f.held} rx="3" className="cel-fill" />
        <text x="206" y="153" className="cel-num">{pct(f.held)}</text>
        <path d="M206 186v14M194 200h24M199 205h14M203 210h6" className="cel-ground" />
        <text x="252" y="136" className="cel-soft">capa-</text><text x="252" y="151" className="cel-soft">citor</text>
      </svg>
    )
  }
  const [a, b] = [String(q), String(1 - q)]
  const side = (x: number, own: string, out: 1 | -1) => <>
    <path d={`M${x} 46V63`} className="cel-wire" data-v="1" /><path d={`M${x} 93V143`} className="cel-wire" data-v={own} /><path d={`M${x} 173V188`} className="cel-wire" data-v="0" />
    <path d={`M${x - 8} 46h16`} className="cel-wire" data-v="1" /><path d={`M${x - 9} 188h18M${x - 5} 193h10M${x - 2} 198h4`} className="cel-ground" />
    <Mos x={x} y={78} on={own === '1'} p gate={out} /><Mos x={x} y={158} on={own === '0'} gate={out} />
  </>
  return (
    <svg className="cel" viewBox="0 0 300 236" role="img" aria-label={`An SRAM cell that holds ${q}: the word line is ${word}, the bit lines are at ${pct(f.line)} and ${pct(f.other)}`}>
      <path d="M14 26H286" className="cel-wire" data-v={word} data-thick /><text x="286" y="17" className="cel-end">word line {word}</text>
      <path d="M22 44V210" className="cel-wire" data-v={L} data-thick /><path d="M278 44V210" className="cel-wire" data-v={R} data-thick />
      <text x="14" y="229">bit line {pct(f.line)}</text><text x="286" y="229" className="cel-end">opposite line {pct(f.other)}</text>
      <path d="M60 26V103M240 26V103" className="cel-wire" data-v={word} />
      <path d="M22 112H45" className="cel-wire" data-v={L} /><path d="M255 112H278" className="cel-wire" data-v={R} />
      <path d="M75 112H108" className="cel-wire" data-v={a} /><path d="M225 112H192" className="cel-wire" data-v={b} />
      <path d="M192 106H132M124 78H132V158H117" className="cel-wire" data-v={b} /><path d="M108 124H168M176 78H168V158H183" className="cel-wire" data-v={a} />
      {side(108, a, 1)}{side(192, b, -1)}
      <Mos x={60} y={112} on={f.word === 1} gate={-1} flat /><Mos x={240} y={112} on={f.word === 1} gate={-1} flat />
      <circle cx="92" cy="112" r="11" className="cel-knot" data-v={a} /><text x="92" y="112" className="cel-bit" data-v={a}>{a}</text>
      <circle cx="208" cy="112" r="11" className="cel-knot" data-v={b} /><text x="208" y="112" className="cel-bit" data-v={b}>{b}</text>
    </svg>
  )
}
