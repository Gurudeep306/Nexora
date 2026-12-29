/* What the figures of this folder share: choosing an example, writing an own one, and the drawing of a formula as a tree. */
import { useState, type ReactNode } from 'react'
import type { Tree, TreeNode } from './rules/tree.ts'

export function Pick({ label, names, now, onPick }: { label: string; names: string[]; now: number; onPick: (i: number) => void }) {
  if (names.length < 2) return null
  return <div className="chip-seg" role="group" aria-label={label}>{names.map((n, i) => <button key={n} type="button" aria-pressed={now === i} onClick={() => onPick(i)}>{n}</button>)}</div>
}
const KEYS = ['¬', '∧', '∨', '→', '↔', '⊕']
/** A line for the reader's own formula. `use` throws a plain sentence when it cannot be used. */
export function Own({ hint, label, button = 'Use it', keys = KEYS, max = 60, use }: { hint: string; label: string; button?: string; keys?: string[]; max?: number; use: (text: string) => void }) {
  const [draft, setDraft] = useState('')
  const [wrong, setWrong] = useState('')
  const [box, setBox] = useState<HTMLInputElement | null>(null)
  const add = (k: string) => {
    const at = box?.selectionStart ?? draft.length
    setDraft(draft.slice(0, at) + k + draft.slice(box?.selectionEnd ?? at))
    setWrong('')
    requestAnimationFrame(() => { box?.focus(); box?.setSelectionRange(at + k.length, at + k.length) })
  }
  return (
    <form className="lg-own" onSubmit={(e) => { e.preventDefault(); try { use(draft.trim()); setWrong('') } catch (x) { setWrong((x as Error).message) } }}>
      <div className="chip-own">
        <input ref={setBox} value={draft} onChange={(e) => { setDraft(e.target.value); setWrong('') }} placeholder={hint} aria-label={label} aria-invalid={!!wrong} maxLength={max} autoComplete="off" autoCapitalize="off" spellCheck={false} />
        <button type="submit" disabled={!draft.trim()}>{button}</button>
      </div>
      <div className="lg-keys" role="group" aria-label="Signs">{keys.map((k) => <button key={k} type="button" onClick={() => add(k)}>{k}</button>)}</div>
      {wrong && <div className="chip-wrong" role="alert">{wrong}</div>}
    </form>
  )
}

const [ACROSS, DOWN, R] = [46, 58, 16]
export interface Look { one?: boolean; /** Nothing is known of it yet. */ dark?: boolean; tone?: 'now' | 'bad' | 'pick'; wait?: number }
/** The tree. Everything on it is a real button for the keyboard. */
export function TreeDrawing({ tree, look, label, onTap }: { tree: Tree; look: (n: TreeNode) => Look; label: (n: TreeNode) => string; onTap?: (n: TreeNode) => void }) {
  const w = Math.max(tree.wide * ACROSS + 24, 230)
  const pad = (w - tree.wide * ACROSS) / 2
  const at = new Map(tree.nodes.map((n) => [n.id, { x: pad + n.x * ACROSS, y: 24 + n.y * DOWN }]))
  const h = 48 + tree.deep * DOWN
  const delay = (ms = 0) => ({ transitionDelay: `${ms}ms` })
  return (
    <svg className="lg-tree" viewBox={`0 0 ${w} ${h}`} style={{ maxWidth: w * 1.35 }} role="group" aria-label={`The formula ${tree.text} as a tree`}>
      {tree.nodes.flatMap((n) => n.kids.map((k) => {
        const [a, b] = [at.get(n.id)!, at.get(k)!]
        const l = look(tree.nodes.find((m) => m.id === k)!)
        return <path key={k} className="lg-edge" d={`M${b.x} ${b.y - R}C${b.x} ${b.y - R - 17} ${a.x} ${a.y + R + 17} ${a.x} ${a.y + R}`} data-one={(l.one && !l.dark) || undefined} data-dark={l.dark || undefined} style={delay(l.wait)} />
      }))}
      {tree.nodes.map((n) => {
        const { x, y } = at.get(n.id)!
        const l = look(n)
        const leaf = !n.kids.length
        return (
          <g key={n.id} className="lg-node" transform={`translate(${x} ${y})`} data-leaf={leaf || undefined} data-one={(l.one && !l.dark) || undefined} data-dark={l.dark || undefined} data-tone={l.tone} data-tap={!!onTap || undefined}
            role={onTap ? 'button' : 'img'} tabIndex={onTap ? 0 : undefined} aria-label={`${n.sign}${l.dark ? '' : l.one ? 'T' : 'F'}: ${label(n)}`} aria-pressed={onTap && leaf ? !!l.one : undefined} onClick={onTap && (() => onTap(n))} onKeyDown={onTap && ((e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTap(n) } })}>
            <circle className="lg-hit" r={23} />
            {leaf ? <rect className="lg-disc" x={-R} y={-R} width={2 * R} height={2 * R} rx={8} style={delay(l.wait)} /> : <circle className="lg-disc" r={R} style={delay(l.wait)} />}
            <text style={delay(l.wait)}>{n.sign}</text>
            {!l.dark && <text className="lg-value" x={R + 7} y={-R + 4} style={delay(l.wait)}>{l.one ? 'T' : 'F'}</text>}
          </g>
        )
      })}
    </svg>
  )
}
export const Desk = ({ children, box, two }: { children: ReactNode; box: React.Ref<HTMLDivElement>; two?: boolean }) => <div className={`chip-desk lg${two ? ' chip-two' : ''}`} ref={box} data-zoom-skip>{children}</div>
