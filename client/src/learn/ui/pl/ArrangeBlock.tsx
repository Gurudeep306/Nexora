import { useMemo, useState } from 'react'
import { Reorder, useDragControls, useReducedMotion } from 'motion/react'
import { ArrowDown, ArrowUp, Check, GripVertical, X } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { Button } from '@/components/sc/button'
import { Dropdown } from '@/components/sc/dropdown'
import { arrangeLine, arrangePieces, arrangeProgram, arrangeWrong, type PackArrange } from '../../content/languages/pack'
import { plInfo, type PlLang } from '../../content/languages/langs'
import { isDone, mark, qKey, useProgress } from '../../progress'
import { hashShuffle } from '../shuffle'
import { Inline } from '../../md'
import { CodeText, Span } from './Code'
import { Beat, FromPack, useAnswered } from './packs'

/**
 * A finished program with its lines shuffled, some with a blank to fill
 * (faded Parsons problems). Drag a line, or move it with its arrows or
 * Alt+Up and Alt+Down; Check marks the lines that are not in place yet.
 */
export function ArrangeBlock({ id, title, goal, stdin }: { id: string; title: string; goal: string; stdin?: string }) {
  return (
    <FromPack pick={(p) => p.arrange[id]} title={title} height={320}>
      {(a, pack, topic) => <Arrange key={pack.lang} id={id} a={a} lang={pack.lang} item={qKey(`${topic}/${id}`)} title={title} goal={goal} stdin={stdin} />}
    </FromPack>
  )
}

function Arrange({ id, a, lang, item, title, goal, stdin }: { id: string; a: PackArrange; lang: PlLang; item: string; title: string; goal: string; stdin?: string }) {
  const { items } = useProgress()
  const answered = useAnswered()
  const start = useMemo(() => {
    const order = hashShuffle(a.lines.map((_, i) => i), `${item}/${lang}`)
    // Lines with the same text can make a shuffle that is already right.
    return arrangeWrong(a, order).length ? order : [...order].reverse()
  }, [a, item, lang])
  const [order, setOrder] = useState(start)
  /** Blank key "line.blank" → the option picked. */
  const [picked, setPicked] = useState<Record<string, string>>({})
  const [checked, setChecked] = useState<{ lines: Set<number>; blanks: Set<string> } | null>(null)
  const right = !!checked && !checked.lines.size && !checked.blanks.size
  const blanks = a.lines.flatMap((l, i) => arrangePieces(l).filter((p) => typeof p !== 'string').map((p, k) => ({ key: `${i}.${k}`, options: (p as { options: string[] }).options })))
  const empty = blanks.filter((b) => !picked[b.key]).length

  const change = (next: number[]) => {
    setOrder(next)
    setChecked(null)
  }
  const move = (place: number, by: -1 | 1) => {
    const to = place + by
    if (right || to < 0 || to >= order.length) return
    const next = [...order]
    ;[next[place], next[to]] = [next[to], next[place]]
    change(next)
  }
  const check = () => {
    const lines = new Set(arrangeWrong(a, order).map((place) => order[place]))
    const bad = new Set(blanks.filter((b) => picked[b.key] !== b.options[0]).map((b) => b.key))
    setChecked({ lines, blanks: bad })
    const ok = !lines.size && !bad.size
    if (ok || !isDone(items[item])) mark(item, ok ? 'correct' : 'wrong')
    answered('arrange', id, ok)
  }
  // The space every line shares says nothing, and on a phone it costs a third of the width.
  const shared = Math.min(...a.lines.map((l) => l.length - l.trimStart().length))
  const off = checked ? checked.lines.size : 0

  return (
    <Beat title={title} say={<Inline text={goal} />} kind="arrange" aside={isDone(items[item]) ? <Done /> : undefined}>
      <div className="plb-card plb-arrange">
        {a.before && <CodeText code={a.before} lang={lang} numbers={false} />}
        <Reorder.Group axis="y" values={order} onReorder={(v) => !right && change(v as number[])} as="ol" className="plb-lines" aria-label={`${plInfo(lang).label} lines to put in order`}>
          {order.map((line, place) => (
            <Line
              key={line}
              line={line}
              place={place}
              last={order.length - 1}
              text={a.lines[line].slice(shared)}
              lang={lang}
              fixed={right}
              wrong={!!checked?.lines.has(line)}
              badBlanks={checked?.blanks}
              picked={picked}
              onPick={(k, v) => {
                setPicked((p) => ({ ...p, [k]: v }))
                setChecked(null)
              }}
              onMove={move}
            />
          ))}
        </Reorder.Group>
        {a.after && <CodeText code={a.after} lang={lang} numbers={false} />}
        <div className="plb-actions">
          {!right && (
            <Button size="sm" variant="secondary" onClick={check} disabled={empty > 0}>
              Check
            </Button>
          )}
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              change(start)
              setPicked({})
            }}
          >
            Start again
          </Button>
          {!!empty && <span className="plb-quiet">{empty === 1 ? 'One blank to fill.' : `${empty} blanks to fill.`}</span>}
        </div>
        <div aria-live="polite" className="plb-result">
          {checked && (
            <p className="plb-verdict" data-tone={right ? 'ok' : 'err'}>
              <Icon icon={right ? Check : X} size={16} />{' '}
              {right ? 'It works. This is what it prints:' : [off ? `${off} line${off === 1 ? ' is' : 's are'} not in place yet` : '', checked.blanks.size ? `${checked.blanks.size} blank${checked.blanks.size === 1 ? ' is' : 's are'} wrong` : ''].filter(Boolean).join(', ') + '.'}
            </p>
          )}
          {right && (
            <>
              {stdin && (
                <p className="plb-quiet">
                  Input: <code>{stdin.trim()}</code>
                </p>
              )}
              <pre className="plb-out" tabIndex={0} aria-label="Output">
                {a.out.replace(/\n$/, '')}
              </pre>
            </>
          )}
        </div>
        <span className="sr-only">{right ? arrangeProgram(a) : ''}</span>
      </div>
    </Beat>
  )
}

export function Done() {
  return (
    <span className="plb-done">
      <Icon icon={Check} size={16} /> Done
    </span>
  )
}

interface LineProps {
  line: number
  place: number
  last: number
  text: string
  lang: PlLang
  fixed: boolean
  wrong: boolean
  badBlanks?: Set<string>
  picked: Record<string, string>
  onPick: (key: string, value: string) => void
  onMove: (place: number, by: -1 | 1) => void
}
function Line({ line, place, last, text, lang, fixed, wrong, badBlanks, picked, onPick, onMove }: LineProps) {
  const drag = useDragControls()
  const still = useReducedMotion()
  let blank = 0
  const plain = arrangeLine(text, (n) => picked[`${line}.${n}`] ?? 'blank').trim()
  return (
    <Reorder.Item
      value={line}
      as="li"
      dragListener={false}
      dragControls={drag}
      transition={still ? { duration: 0 } : { type: 'spring', stiffness: 500, damping: 40 }}
      className="plb-aline"
      data-wrong={wrong || undefined}
      onKeyDown={(e) => {
        if (!e.altKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return
        e.preventDefault()
        onMove(place, e.key === 'ArrowUp' ? -1 : 1)
      }}
    >
      <span className="plb-grip" aria-hidden="true" onPointerDown={(e) => !fixed && drag.start(e)} data-off={fixed || undefined}>
        <Icon icon={GripVertical} size={16} />
      </span>
      <code className="plb-atext">
        {arrangePieces(text).map((p, i) => {
          if (typeof p === 'string') return <Span key={i} text={p} lang={lang} />
          const key = `${line}.${blank++}`
          return (
            <Dropdown
              key={i}
              size="sm"
              className="plb-blank"
              aria-label={`Blank in line ${place + 1}`}
              placeholder="choose"
              value={picked[key] ?? ''}
              disabled={fixed}
              onChange={(e) => onPick(key, e.target.value)}
              options={[...p.options].sort((x, y) => (x < y ? -1 : 1)).map((o) => ({ value: o, label: o }))}
              data-wrong={badBlanks?.has(key) || undefined}
            />
          )
        })}
      </code>
      {wrong && <span className="sr-only">, not in place yet</span>}
      <span className="plb-amove">
        <Button variant="ghost" size="icon-sm" disabled={fixed || place === 0} onClick={() => onMove(place, -1)} aria-label={`Move up: ${plain}`}>
          <Icon icon={ArrowUp} size={16} />
        </Button>
        <Button variant="ghost" size="icon-sm" disabled={fixed || place === last} onClick={() => onMove(place, 1)} aria-label={`Move down: ${plain}`}>
          <Icon icon={ArrowDown} size={16} />
        </Button>
      </span>
    </Reorder.Item>
  )
}
