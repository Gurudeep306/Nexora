import { useEffect, useRef, useState } from 'react'
import { ArrowLeftRight, Equal, TriangleAlert } from '@/components/icon/lucide'
import type { LucideIcon } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { Button } from '@/components/sc/button'
import { BRIDGE_LABEL, moveLabel, type BridgeLabel, type LangPack, type PackMove } from '../../content/languages/pack'
import { plInfo, type PlLang } from '../../content/languages/langs'
import { Inline } from '../../md'
import type { Block } from '../../types'
import { CodeMorph, CodeText } from './Code'
import { Beat, FromPack, getPack, useAnswered, useTopicPack } from './packs'
import { TargetPick, useTarget } from './target'

type Move = Extract<Block, { t: 'move' }>
const ICON: Partial<Record<BridgeLabel, LucideIcon>> = { same: Equal, words: ArrowLeftRight, trap: TriangleAlert }

/**
 * A whole program moves to another language, one piece at a time. Where a
 * piece could do something else over there, the reader says first whether it
 * does; then it turns, and says what it is: same, new words or a trap.
 */
export function MoveBlock({ b }: { b: Move }) {
  return (
    <FromPack pick={(p) => p.moves?.[b.id]} title={b.title} height={480}>
      {(mine, pack, topic) => <Mover key={pack.lang} b={b} mine={mine} pack={pack} topic={topic} />}
    </FromPack>
  )
}

function Mover({ b, mine, pack, topic }: { b: Move; mine: PackMove; pack: LangPack; topic: string }) {
  const { langs } = useTopicPack()!
  const [to, pick] = useTarget(pack.lang, langs)
  const [theirs, setTheirs] = useState<{ lang: PlLang; move: PackMove } | null>(null)
  const [failed, setFailed] = useState(false)
  const [tries, setTries] = useState(0)
  useEffect(() => {
    let live = true
    getPack(topic, to).then(
      (p) => {
        const move = p.moves?.[b.id]
        if (!live || !move || 'none' in move) return
        setFailed(false)
        setTheirs({ lang: to, move })
      },
      () => live && setFailed(true),
    )
    return () => {
      live = false
    }
  }, [topic, to, b.id, tries])
  const ready = theirs?.lang === to ? theirs.move : null
  return (
    <Beat title={b.title} say={b.say && <Inline text={b.say} />} kind="move">
      <div className="plb-card">
        <TargetPick mine={pack.lang} langs={langs} to={to} pick={pick} />
        {failed ? (
          <p className="plb-quiet" role="alert">
            {plInfo(to).label} did not load.{' '}
            <button type="button" className="plb-link" onClick={() => setTries((n) => n + 1)}>
              Try again
            </button>
          </p>
        ) : ready ? (
          <Pieces key={to} b={b} from={{ lang: pack.lang, move: mine }} to={{ lang: to, move: ready }} />
        ) : (
          <div className="plb-wait" role="status" style={{ blockSize: 400 }} aria-busy="true" aria-label={`Loading ${plInfo(to).label}`} />
        )}
      </div>
    </Beat>
  )
}

interface Side {
  lang: PlLang
  move: PackMove
}

function Pieces({ b, from, to }: { b: Move; from: Side; to: Side }) {
  /** Pieces before `at` have moved; the one at `at` is being looked at. */
  const [at, setAt] = useState(0)
  const [said, setSaid] = useState<Record<string, boolean>>({})
  const [turned, setTurned] = useState(false)
  const answered = useAnswered()
  const next = useRef<HTMLButtonElement>(null)
  const over = at === b.pieces.length
  const piece = b.pieces[at]
  const labels = b.pieces.map((p) => moveLabel(from.move.pieces[p.id], to.move.pieces[p.id]))
  const [mine, theirs] = [plInfo(from.lang).label, plInfo(to.lang).label]
  const turn = (same?: boolean) => {
    if (same !== undefined) setSaid((s) => ({ ...s, [piece.id]: same }))
    setTurned(true)
    requestAnimationFrame(() => next.current?.focus({ preventScroll: true }))
  }
  const go = () => {
    setTurned(false)
    setAt(at + 1)
    if (at + 1 < b.pieces.length) return
    const missed = asked.find((p) => said[p.id] !== (labels[b.pieces.indexOf(p)] !== 'trap'))
    answered('move', b.id, !missed, { pick: missed?.id })
  }
  const again = () => {
    setAt(0)
    setSaid({})
    setTurned(false)
  }
  const asked = b.pieces.filter((p) => p.ask)
  const right = asked.filter((p) => said[p.id] === (labels[b.pieces.indexOf(p)] !== 'trap')).length
  const count = (label: BridgeLabel, one: string, many: string) => {
    const n = labels.filter((x) => x === label).length
    return n && `${n} ${n === 1 ? one : many}`
  }
  const mineNow = piece && from.move.pieces[piece.id]
  const theirsNow = piece && to.move.pieces[piece.id]

  return (
    <>
      <ol className="plb-pieces" aria-label={`The program, on its way from ${mine} to ${theirs}`}>
        {b.pieces.map((p, i) => {
          const moved = i < at || (i === at && turned)
          return (
            <li key={p.id} className="plb-piece" data-state={i === at ? 'now' : i < at ? 'moved' : 'waiting'} aria-current={i === at ? 'step' : undefined}>
              <CodeMorph code={(moved ? to : from).move.pieces[p.id].code} lang={moved ? to.lang : from.lang} />
              {moved && (
                <span className="plb-chip" data-label={labels[i]}>
                  {ICON[labels[i]] && <Icon icon={ICON[labels[i]]!} size={16} />} <span className="plb-chip-word">{BRIDGE_LABEL[labels[i]]}</span>
                </span>
              )}
            </li>
          )
        })}
      </ol>
      <div className="plb-move-now" aria-live="polite">
        {!over && !turned && (
          <>
            <p className="plb-strong">
              {at + 1} of {b.pieces.length}: {piece.name}
            </p>
            {piece.ask ? (
              <>
                <p className="plb-quiet">In {theirs} it is:</p>
                <CodeText code={theirsNow.code} lang={to.lang} numbers={false} />
                <p className="plb-say">Does it do the same there?</p>
                <div className="plb-actions">
                  <Button size="sm" variant="outline" onClick={() => turn(true)}>
                    Yes, the same
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => turn(false)}>
                    No, something else
                  </Button>
                </div>
              </>
            ) : (
              <div className="plb-actions">
                <Button size="sm" onClick={() => turn()}>
                  Turn it into {theirs}
                </Button>
              </div>
            )}
          </>
        )}
        {!over && turned && (
          <>
            <p className="plb-strong">
              {piece.ask && (said[piece.id] === (labels[at] !== 'trap') ? 'Right. ' : 'Not quite. ')}
              {labels[at] === 'trap' ? 'It does something else.' : labels[at] === 'words' ? 'New words, same thing.' : 'The same.'}
            </p>
            {theirsNow.says !== undefined && mineNow.says !== undefined && (
              <dl className="plb-example">
                <div>
                  <dt>{mine} prints</dt>
                  <dd>
                    <pre>{mineNow.says}</pre>
                  </dd>
                </div>
                <div>
                  <dt>{theirs} prints</dt>
                  <dd>
                    <pre>{theirsNow.says}</pre>
                  </dd>
                </div>
              </dl>
            )}
            {theirsNow.note && (
              <p className="plb-say">
                <Inline text={theirsNow.note} />
              </p>
            )}
            <div className="plb-actions">
              <Button ref={next} size="sm" onClick={go}>
                {at + 1 === b.pieces.length ? 'See what it cost' : 'Next piece'}
              </Button>
            </div>
          </>
        )}
        {over && (
          <>
            <p className="plb-strong">
              {[count('same', 'stays', 'stay'), count('words', 'gets new words', 'get new words'), count('trap', 'is a trap', 'are traps')].filter(Boolean).join(', ')}. You called {right} of {asked.length}.
            </p>
            <dl className="plb-example">
              <div>
                <dt>In {mine}</dt>
                <dd>
                  <pre>{from.move.out.trimEnd()}</pre>
                </dd>
              </div>
              <div>
                <dt>In {theirs}</dt>
                <dd>
                  <pre>{to.move.out.trimEnd()}</pre>
                </dd>
              </div>
            </dl>
            <div className="plb-actions">
              <Button size="sm" variant="ghost" onClick={again}>
                Move it again
              </Button>
            </div>
          </>
        )}
      </div>
    </>
  )
}
