import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import { ArrowLeftRight, CircleSlash, Equal, Star, TriangleAlert } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import type { LucideIcon } from '@/components/icon/lucide'
import { Segmented } from '@/components/sc/segmented'
import { Dropdown } from '@/components/sc/dropdown'
import { useViewport } from '@/components/shell/useViewport'
import { BRIDGE_LABEL, bridgeLabel, type BridgeCell, type BridgeLabel, type BridgeSide, type LangPack } from '../../content/languages/pack'
import { plInfo, type PlLang } from '../../content/languages/langs'
import { CodeMorph, CodeText } from './Code'
import { Inline } from '../../md'
import { Beat, FromPack, getPack, useTopicPack } from './packs'
import { useTarget } from './target'

const ICON: Record<BridgeLabel, LucideIcon> = { same: Equal, words: ArrowLeftRight, trap: TriangleAlert, only: Star, not: CircleSlash }

/**
 * The same code in another language. The reader's own code is on screen first;
 * choosing a language turns it into that language's code, and every row says
 * what the difference is worth: same, new words, a trap, only there, not there.
 */
export function BridgeBlock({ id, next, title = 'In another language', rows }: { id: string; next?: true; title?: string; rows: { id: string; name: string }[] }) {
  return (
    <FromPack pick={(p) => p.bridge[id]} title={title} height={360}>
      {(mine, pack, topic) => <Bridge key={pack.lang} id={id} next={next} title={title} rows={rows} mine={mine} pack={pack} topic={topic} />}
    </FromPack>
  )
}

function Bridge({ id, next, title, rows, mine, pack, topic }: { id: string; next?: true; title: string; rows: { id: string; name: string }[]; mine: BridgeSide; pack: LangPack; topic: string }) {
  const { langs } = useTopicPack()!
  const others = langs.filter((l) => l !== pack.lang)
  const vp = useViewport()
  const still = useReducedMotion()
  const [here, setHere] = useState<PlLang>(others.find((l) => l === (pack.lang === 'python' ? 'c' : 'python')) ?? others[0] ?? pack.lang)
  const [picked, pick] = useTarget(pack.lang, langs)
  const [to, setTo] = next ? [picked, pick] : [here, setHere]
  const [theirs, setTheirs] = useState<{ lang: PlLang; side: BridgeSide } | null>(null)
  const [failed, setFailed] = useState(false)
  // The first change waits until the block is in view, so it is seen.
  const [seen, setSeen] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (seen || !box.current) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.35 })
    io.observe(box.current)
    return () => io.disconnect()
  }, [seen])
  useEffect(() => {
    if (!seen || to === pack.lang) return
    let live = true
    const wait = theirs || still ? 0 : 700
    const t = window.setTimeout(() => {
      getPack(topic, to).then(
        (p) => {
          if (!live) return
          setFailed(false)
          setTheirs({ lang: to, side: p.bridge[id] })
        },
        () => live && setFailed(true),
      )
    }, wait)
    return () => {
      live = false
      window.clearTimeout(t)
    }
    // `theirs` only decides the first wait.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen, to, topic, id, pack.lang, still])

  // Until the chosen language arrives, the side still shows the code it will change from, and says so.
  const now = theirs ?? { lang: pack.lang, side: mine }
  const options = others.map((l) => ({ value: l, label: plInfo(l).label, content: plInfo(l).label }))
  return (
    <Beat title={title} kind="bridge">
      <div className="plb-card" ref={box}>
        <div className="plb-bridge-pick">
          <span className="plb-quiet">{plInfo(pack.lang).label} to</span>
          {vp === 'phone' ? (
            <Dropdown aria-label="The other language" value={to} onChange={(e) => setTo(e.target.value as PlLang)} options={others.map((l) => ({ value: l, label: plInfo(l).label }))} />
          ) : (
            <Segmented size="sm" label="The other language" value={to} onValueChange={(v) => setTo(v as PlLang)} options={options} />
          )}
        </div>
        <div className="plb-sides">
          <figure className="plb-side" data-mine>
            <figcaption>{plInfo(pack.lang).label}, yours</figcaption>
            <CodeText code={mine.code} lang={pack.lang} numbers={false} />
          </figure>
          <figure className="plb-side" aria-live="polite" aria-busy={now.lang !== to && !failed}>
            <figcaption>{now.lang === to || failed ? plInfo(now.lang).label : `Turning into ${plInfo(to).label}`}</figcaption>
            <CodeMorph code={now.side.code} lang={now.lang} />
          </figure>
        </div>
        {failed && (
          <p className="plb-quiet" role="alert">
            {plInfo(to).label} did not load. Pick it again to retry.
          </p>
        )}
        {theirs && (
          <ul className="plb-rows">
            {rows.map((r) => (
              <Row key={`${r.id}-${now.lang}`} name={r.name} from={mine.rows[r.id]} to={now.side.rows[r.id]} mineIn={pack.lang} theirsIn={now.lang} />
            ))}
          </ul>
        )}
      </div>
    </Beat>
  )
}

function Row({ name, from, to, mineIn, theirsIn }: { name: string; from?: BridgeCell; to?: BridgeCell; mineIn: PlLang; theirsIn: PlLang }) {
  // Missing in both languages: nothing to compare.
  if (!to || ('none' in to && (!from || 'none' in from))) return null
  const label = bridgeLabel(from, to)
  // Missing on the reader's own side: say what they write instead, then what is new.
  const mine = from && 'none' in from ? `In ${plInfo(mineIn).label}: ${from.instead}` : ''
  const note = [mine, 'none' in to ? to.instead : to.note].filter(Boolean).join(' ')
  return (
    <li className="plb-row" data-label={label}>
      <span className="plb-row-name">{name}</span>
      <span className="plb-row-code">
        <span className="sr-only">{plInfo(mineIn).label}: </span>
        <code>{from && !('none' in from) ? from.code : 'none'}</code>
      </span>
      <span className="plb-row-code" data-theirs>
        <span className="sr-only">{plInfo(theirsIn).label}: </span>
        <code>{'none' in to ? 'none' : to.code}</code>
      </span>
      <span className="plb-chip" data-label={label}>
        <Icon icon={ICON[label]} size={16} /> {label === 'only' ? `Only in ${plInfo(theirsIn).label}` : label === 'not' ? `Not in ${plInfo(theirsIn).label}` : BRIDGE_LABEL[label]}
      </span>
      {note && <span className="plb-row-note"><Inline text={note} /></span>}
    </li>
  )
}
