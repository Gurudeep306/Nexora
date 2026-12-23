/*
  Nexora Motion, strings and languages: the stage. Every figure is laid out at
  its full size from the start and each step fills in its part, so nothing
  moves when something new arrives. The accent is what this step adds; ink is
  what is there; green and red appear only with a verdict.
*/
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { usePrefersReduced } from '../MotionStage.tsx'
import { LINE, sup, type Picture, type StringsFrame } from './frames.ts'
import { READINGS, show } from './rules.ts'
import '../automata/automata.css'
import './strings.css'

type Pic<K extends Picture['kind']> = Extract<Picture, { kind: K }>
/** One change, in ms at 1×. */
const CHANGE = 700
const vars = (o: Record<string, string | number>) => o as CSSProperties
const cls = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ')

export interface StringsStageProps {
  frames: StringsFrame[]
  index: number
  speed?: number
  /** Cut to each step without movement. */
  still?: boolean
  label: string
  onSettled?: () => void
}

export function StringsStage({ frames, index, speed = 1, still = false, label, onSettled }: StringsStageProps) {
  const reduced = usePrefersReduced()
  const step = Math.max(0, Math.min(frames.length - 1, index))
  const cut = reduced || still
  // Only the next step of the same figure moves; a jump shows its picture at once.
  const [at, setAt] = useState({ step, frames, moving: false })
  if (at.step !== step || at.frames !== frames) setAt({ step, frames, moving: at.frames === frames && step === at.step + 1 && !cut })
  const done = useRef(onSettled)
  useLayoutEffect(() => {
    done.current = onSettled
  })
  useEffect(() => {
    const id = window.setTimeout(() => done.current?.(), at.moving ? CHANGE / speed : 0)
    return () => window.clearTimeout(id)
  }, [at, speed])

  const pic = frames[step].pic
  const last = frames[frames.length - 1].pic
  return (
    <div className="st-stage" data-kind={pic.kind} data-moving={at.moving || undefined} style={vars({ '--ms': `${CHANGE / speed}ms` })} role="img" aria-label={label}>
      {pic.kind === 'language' && <Language p={pic} all={last as Pic<'language'>} />}
      {pic.kind === 'parts' && <Parts p={pic} all={last as Pic<'parts'>} />}
      {pic.kind === 'join' && <Join p={pic} />}
      {pic.kind === 'dials' && <Dials p={pic} />}
      {pic.kind === 'cut' && <Cut p={pic} />}
      {pic.kind === 'powers' && <Powers p={pic} />}
      {pic.kind === 'laws' && <Laws p={pic} />}
      {pic.kind === 'grow' && <GrowRows p={pic} />}
      {pic.kind === 'choose' && <Choose p={pic} />}
    </div>
  )
}

/** A string on a tile. `wait` (0 to 1) is when it arrives during the change. */
function Tile({ s, state, wait = 0 }: { s: string; state?: 'new' | 'in' | 'out' | 'again' | 'off'; wait?: number }) {
  return (
    <span className="st-tile" data-state={state} style={vars({ '--wait': wait.toFixed(2) })}>
      {show(s)}
    </span>
  )
}

function Row({ name, on, children, end }: { name: ReactNode; on: boolean; children: ReactNode; end?: ReactNode }) {
  return (
    <div className="st-row" data-on={on || undefined}>
      <span className="st-row-name">{name}</span>
      <span className="st-tiles">{children}</span>
      {end !== undefined && <span className="st-row-end">{end}</span>}
    </div>
  )
}

function Language({ p, all }: { p: Pic<'language'>; all: Pic<'language'> }) {
  const has = p.reading && READINGS[p.reading].has
  return (
    <div className="st-rows">
      <div className="st-head">
        <span>Length</span>
        <span className="st-row-end">Strings</span>
      </div>
      {all.rows.map(({ words }, k) => (
        <Row key={k} name={k} on={k < p.rows.length} end={words.length}>
          {words.map((w, i) => (
            <Tile key={w} s={w} state={has ? (has(w) ? 'in' : 'out') : k === p.rows.length - 1 ? 'new' : undefined} wait={i / words.length} />
          ))}
        </Row>
      ))}
    </div>
  )
}

function Parts({ p, all }: { p: Pic<'parts'>; all: Pic<'parts'> }) {
  const w = p.window
  return (
    <>
      <div className="st-word" style={vars({ '--n': p.word.length })}>
        {[...p.word].map((c, i) => (
          <span key={i} className="am-cell">
            {c}
          </span>
        ))}
        {w && <span key={w.k} className="st-window" style={vars({ '--k': w.k, '--from': w.from, '--to': w.to })} />}
      </div>
      <div className="st-rows">
        <div className="st-head">
          <span>Length</span>
          <span className="st-row-end">Places</span>
        </div>
        {all.rows.map(({ k, chips }, r) => (
          <Row key={k} name={k} on={r < p.rows.length} end={chips.length}>
            {chips.map((c, i) => (
              <Tile key={i} s={c.s} state={c.again ? 'again' : r === p.rows.length - 1 && !p.eps ? 'new' : undefined} wait={i / chips.length} />
            ))}
          </Row>
        ))}
        <Row name={0} on={p.eps} end={1}>
          <Tile s="" state="new" />
        </Row>
      </div>
    </>
  )
}

function Join({ p }: { p: Pic<'join'> }) {
  const none = <span className="st-none">∅ has no strings</span>
  return (
    <>
      <div className="st-join" style={vars({ '--n': Math.max(1, p.b.length) })}>
        <span className="st-corner">first · second</span>
        {p.b.length ? p.b.map((y) => <span key={y} className="st-side">{show(y)}</span>) : none}
        {p.a.length === 0 && (
          <>
            {none}
            <span className="st-gap" style={vars({ gridColumn: `span ${Math.max(1, p.b.length)}` })} />
          </>
        )}
        {p.a.map((x, r) => (
          <div key={x} className="st-join-row">
            <span className="st-side" data-now={(r === p.rows - 1 && !p.result) || undefined}>
              {show(x)}
            </span>
            {p.b.length === 0 && <span className="st-gap" />}
            {p.b.map((y, c) => (
              <span key={y} className="st-made" data-on={r < p.rows || undefined}>
                <Tile s={x + y} state={p.again[r][c] ? 'again' : r === p.rows - 1 && !p.result ? 'new' : undefined} wait={c / p.b.length} />
              </span>
            ))}
          </div>
        ))}
      </div>
      <div className="st-result" data-on={p.result ? true : undefined}>
        <span className="st-row-name">Product</span>
        <span className="st-tiles">
          {p.result?.length === 0 && <span className="st-none">∅</span>}
          {(p.result ?? ['']).map((w, i) => (
            <Tile key={w} s={w} state="in" wait={i / 10} />
          ))}
        </span>
      </div>
    </>
  )
}

const DIAL = [0, 1, 2, 3, 4, 5]
function Dials({ p }: { p: Pic<'dials'> }) {
  const cells = (n: number, c: string, from: number) => Array.from({ length: n }, (_, i) => <span key={c + i} className="am-cell st-cell-in" data-new={p.show === from || undefined}>{c}</span>)
  return (
    <div className="st-dials">
      <div className="st-choices">
        <p className="st-choice">
          <span className="st-row-name">From the first set</span>
          <span className="st-line">{p.i ? cells(p.i, 'a', 1) : <Tile s="" />}</span>
        </p>
        <p className="st-choice" data-off={p.show < 2 || undefined}>
          <span className="st-row-name">From the second set</span>
          <span className="st-line">{p.j ? cells(p.j, 'b', 2) : <Tile s="" />}</span>
        </p>
        <p className="st-choice" data-off={p.show < 3 || undefined}>
          <span className="st-row-name">Joined</span>
          <span className="st-line st-joined">
            {p.i + p.j === 0 && <Tile s="" />}
            {cells(p.i, 'a', 3)}
            {cells(p.j, 'b', 3)}
          </span>
        </p>
      </div>
      <div className="st-plane">
        <span className="st-axis st-axis-x">number of a</span>
        <span className="st-axis st-axis-y">number of b</span>
        {[...DIAL].reverse().map((j) => (
          <div key={j} className="st-plane-row">
            <span className="st-tick">{j}</span>
            {DIAL.map((i) => (
              <span
                key={i}
                className="st-square"
                data-lane={(p.show === 1 && i === p.i) || (p.show === 2 && j === p.j) || undefined}
                data-here={(p.show >= 3 && i === p.i && j === p.j) || undefined}
                data-all={p.show === 4 || undefined}
                data-same={(p.show >= 3 && i === j) || undefined}
                style={vars({ '--wait': ((i + j) / 12).toFixed(2) })}
              />
            ))}
          </div>
        ))}
        <div className="st-plane-row">
          <span className="st-tick" />
          {DIAL.map((i) => (
            <span key={i} className="st-tick">
              {i}
            </span>
          ))}
        </div>
        <p className="st-key" data-off={p.show < 3 || undefined}>
          <span className="st-square" data-same /> aⁿbⁿ
          <span className="st-square" data-all data-off={p.show < 4 || undefined} /> <span data-off={p.show < 4 || undefined}>the product</span>
        </p>
      </div>
    </div>
  )
}

function Cut({ p }: { p: Pic<'cut'> }) {
  const laid = p.laid.map((s, i) => ({ s, i, at: p.laid.slice(0, i).join('').length }))
  const at = p.laid.join('').length
  const n = p.word.length
  return (
    <>
      <div className="st-result" data-on>
        <span className="st-row-name">Pieces</span>
        <span className="st-tiles">
          {p.pieces.map((s) => (
            <Tile key={s} s={s} />
          ))}
        </span>
      </div>
      <div className="st-cut" style={vars({ '--n': n })}>
        <div className="st-marks">
          {p.dead.map((d) => (
            <span key={d} className={cls('st-dead', d === p.stuckAt && 'st-dead-new')} style={vars({ '--at': d })}>
              ×
            </span>
          ))}
        </div>
        <div className="st-cells">
          {[...p.word].map((c, i) => (
            <span key={i} className="am-cell" data-covered={i < at || undefined}>
              {c}
            </span>
          ))}
        </div>
        <div className="st-lane">
          {laid.map((b) => (
            <span key={`${b.i}${b.at}${b.s}`} className="st-piece" data-new={(b.i === laid.length - 1 && !p.gone && p.stuckAt === undefined && !p.verdict) || undefined} data-verdict={p.verdict} style={vars({ '--at': b.at, '--k': b.s.length })}>
              {b.s}
            </span>
          ))}
          {p.gone && (
            <span key={`gone${p.stuckAt}`} className="st-piece st-piece-gone" style={vars({ '--at': at, '--k': p.gone.length })}>
              {p.gone}
            </span>
          )}
        </div>
      </div>
      <p className="am-verdict st-verdict" data-verdict={p.verdict === 'in' ? 'accept' : p.verdict === 'out' ? 'reject' : undefined}>
        {p.verdict === 'in' ? 'In L*' : p.verdict === 'out' ? 'Not in L*' : ''}
      </p>
    </>
  )
}

function Powers({ p }: { p: Pic<'powers'> }) {
  return (
    <div className="st-powers" style={vars({ '--n': LINE + 1 })}>
      <div className="st-power st-power-head">
        <span className="st-row-name">Length</span>
        {Array.from({ length: LINE + 1 }, (_, n) => (
          <span key={n}>{n}</span>
        ))}
      </div>
      {Array.from({ length: p.total }, (_, k) => {
        const row = p.rows[k]
        const now = k === p.rows.length - 1
        return (
          <div key={k} className="st-power" data-on={row ? true : undefined} data-same={p.same?.includes(k) || undefined}>
            <span className="st-power-name">L{sup(k)}</span>
            {Array.from({ length: LINE + 1 }, (_, n) => (
              <span key={n} className="st-dot" data-on={row?.on[n] || undefined} data-new={(now && !p.same && row?.fresh[n]) || undefined} style={vars({ '--wait': (n / (LINE + 1)).toFixed(2) })} />
            ))}
          </div>
        )
      })}
    </div>
  )
}

function Laws({ p }: { p: Pic<'laws'> }) {
  const side = (s: 'left' | 'right') => p.rows.map((r, i) => ({ r, i })).filter(({ r }) => r.side === s)
  return (
    <div className="st-laws">
      {(['left', 'right'] as const).map((s) => (
        <div key={s} className="st-law-side">
          <p className="st-row-name">{s === 'left' ? 'Left side' : 'Right side'}</p>
          {side(s).map(({ r, i }) => {
            const extra = r.whole && p.witness && p.witness.left === (s === 'left') ? p.witness.word : null
            const words = extra !== null && !r.words.includes(extra) ? [...r.words, extra] : r.words
            return (
              <div key={i} className="st-law" data-on={i < p.on || undefined} data-whole={r.whole || undefined}>
                <span className="st-law-name">{r.name}</span>
                <span className="st-tiles">
                  {words.length === 0 && <span className="st-none">∅</span>}
                  {words.map((w, j) => (
                    <Tile key={w} s={w} state={w === extra ? 'new' : p.verdict && r.whole ? 'in' : i === p.on - 1 && !p.verdict ? 'new' : undefined} wait={j / words.length} />
                  ))}
                  {r.more && <span className="st-none">…</span>}
                </span>
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}

function Choose({ p }: { p: Pic<'choose'> }) {
  return (
    <div className="st-rows">
      <div className="st-head">
        <span>Keep</span>
        <span className="st-row-end">New choices</span>
      </div>
      {p.rows.map(({ chips }, k) => (
        <Row key={k} name={k ? p.word[k - 1] : '–'} on={k <= p.on} end={chips.length}>
          {chips.map((c, i) => (
            <Tile key={i} s={c.s} state={c.again ? 'again' : k === p.on ? 'new' : undefined} wait={i / chips.length} />
          ))}
        </Row>
      ))}
    </div>
  )
}

function GrowRows({ p }: { p: Pic<'grow'> }) {
  return (
    <div className="st-rows">
      <div className="st-head">
        <span>Length</span>
        <span className="st-row-end">Good strings</span>
      </div>
      {p.rows.map((words, k) => (
        <Row key={k} name={k} on={k <= p.on} end={words.filter((w) => w.ok).length}>
          {words.map((w, i) => (
            <Tile key={w.s} s={w.s} state={!w.ok ? 'again' : k === p.on ? 'new' : undefined} wait={i / words.length} />
          ))}
        </Row>
      ))}
    </div>
  )
}
