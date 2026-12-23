/*
  Nexora Motion, regular expressions: a machine whose arrows carry whole
  expressions. States leave one at a time; the arrows that replace a state are
  drawn in the accent. Every state and arrow keeps one place for the whole
  story: the layout is made once, from every arrow that will ever be drawn.
*/
import { useMemo } from 'react'
import { useBox } from '../automata/MachineStage.tsx'
import { curveAt, curvePath, layoutMachine, type PlacedEdge } from '../automata/layout.ts'
import { labelOf, type Machine } from '../automata/machine.ts'
import { END, START } from './eliminate.ts'
import type { RegexFrame, View } from './frames.ts'
import { print } from './regex.ts'
import { wholeStory } from './stories.ts'

type ArrowView = Extract<View, { k: 'arrows' }>
function Head({ e }: { e: PlacedEdge }) {
  const tip = e.ctrl[e.ctrl.length - 1]
  const back = curveAt(e.ctrl, e.loop ? 0.88 : 0.94)
  const a = Math.atan2(tip[1] - back[1], tip[0] - back[0])
  const p = (d: number, k: number) => `${(tip[0] - Math.cos(a + d) * k).toFixed(1)},${(tip[1] - Math.sin(a + d) * k).toFixed(1)}`
  return <polygon className="am-head" points={`${tip[0].toFixed(1)},${tip[1].toFixed(1)} ${p(0.42, 9)} ${p(0, 6.6)} ${p(-0.42, 9)}`} />
}

export function ArrowStage({ machine, frames, view, label }: { machine: Machine; frames: RegexFrame[]; view: ArrowView; label: string }) {
  const [ref, width] = useBox<HTMLDivElement>()
  const whole = useMemo(() => wholeStory(machine, frames), [machine, frames])
  const lay = useMemo(() => (width ? layoutMachine(whole.machine, width) : null), [whole, width])
  const made = new Set(view.made)
  const through = (e: PlacedEdge) => view.now !== undefined && (e.from === view.now || e.to === view.now)
  const legend = [...view.arrows].flatMap(([k, re]) => {
    const text = print(re)
    const name = whole.names.get(text)
    return name ? [{ k, name, text, hot: made.has(k) }] : []
  })
  return (
    <div className="am-stage" ref={ref}>
      {lay && (
        <svg className="am-svg" viewBox={`0 0 ${lay.w} ${lay.h}`} style={{ width: lay.w, aspectRatio: `${lay.w} / ${lay.h}` }} role="img" aria-label={label}>
          {lay.edges.map((e) => {
            const re = view.arrows.get(e.id)
            const text = re && print(re)
            return (
              <g key={e.id} className="am-arc rx-arc" data-off={!re || undefined} data-hot={(re && (made.has(e.id) || through(e))) || undefined}>
                <path className="am-edge" d={curvePath(e.ctrl)} />
                <Head e={e} />
                {text !== undefined && (
                  <text className={through(e) || made.has(e.id) ? 'am-sym am-sym-hot' : 'am-sym'} x={e.label[0]} y={e.label[1]}>
                    {whole.names.get(text) ?? text}
                  </text>
                )}
              </g>
            )
          })}
          {lay.states.map((s) => {
            const name = labelOf(whole.machine, s.id)
            const edge = s.id === START || s.id === END
            return (
              <g key={s.id} className="am-state rx-state" data-off={!view.states.includes(s.id) || undefined} data-active={s.id === view.now || undefined} data-end={edge || undefined}>
                <circle className="am-face" cx={s.x} cy={s.y} r={lay.r} />
                {s.id === END && <circle className="am-ring" cx={s.x} cy={s.y} r={lay.r - 3} />}
                <text className="am-name" x={s.x} y={s.y} style={name.length > 2 ? { fontSize: 11 } : undefined}>
                  {name}
                </text>
              </g>
            )
          })}
        </svg>
      )}
      {/* Room for the step with the most sums, so the page under the figure never moves. */}
      <ul className="rx-sums" style={{ minHeight: Math.max(1, ...frames.map((f) => (f.view.k === 'arrows' ? f.view.sums.length : 0))) * 28 - 2 }}>
        {view.sums.map((s) => {
          const [way, expr] = s.split(': ')
          return (
            <li key={s}>
              <span>{way}</span>
              <code>{expr}</code>
            </li>
          )
        })}
        {legend.map((l) => (
          <li key={l.k} data-hot={l.hot || undefined}>
            <span>{l.name}</span>
            <code>{l.text}</code>
          </li>
        ))}
      </ul>
    </div>
  )
}
