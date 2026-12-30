/* Peeling an order into antichains from below, or covering it with chains. The longest chain and the largest antichain say that fewer cannot do. */
import { useMemo, useState } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Pick } from '../logic/kit.tsx'
import { Hasse, type Paint } from './Hasse.tsx'
import { covers, fewestChains, heights, largestAntichain, longestChain, places, readOrder } from './rules/order.ts'
import type { SetsOf } from './spec.ts'

const PAINT = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'] as Paint[]
export function LayersFigure({ spec }: { spec: SetsOf<'layers'> }) {
  const [touched, setTouched] = useState(false)
  const [which, setWhich] = useState(0)
  const [chains, setChains] = useState(false)
  const [k, setK] = useState(1)
  const item = spec.items[which]
  const o = useMemo(() => readOrder(item), [item])
  const at = useMemo(() => places(o, item.at), [o, item])
  const parts = useMemo(() => { if (chains) return fewestChains(o); const h = heights(o); return Array.from({ length: Math.max(...h) + 1 }, (_, y) => o.names.flatMap((_n, x) => (h[x] === y ? [x] : []))) }, [o, chains])
  const proof = useMemo(() => (chains ? largestAntichain(o) : longestChain(o)), [o, chains])
  const last = parts.length + 1
  const pick = (i: number) => { setWhich(i); setChains(false); setK(1) }
  const box = usePlay(touched, 1900, () => { if (k < last) setK(k + 1); else if (!chains) { setChains(true); setK(1) } else pick((which + 1) % spec.items.length) })
  const mine = (f: () => void) => { setTouched(true); f() }
  const N = (l: number[]) => `{${l.map((x) => o.names[x]).join(', ')}}`
  const end = k === last
  const of = (x: number) => parts.findIndex((p) => p.includes(x))
  const now = parts[k - 1]
  const says = end ? chains
    ? { title: `${parts.length} chains, and no fewer.`, text: `${N(proof)} is an antichain of ${proof.length}. No two of them fit into one chain, so each needs its own.` }
    : { title: `${parts.length} antichains, and no fewer.`, text: `${proof.map((x) => o.names[x]).join(' < ')} is a chain of ${proof.length}. No two of them fit into one antichain, so each needs its own.` }
    : chains ? { title: `Chain ${k}: ${now.map((x) => o.names[x]).join(' < ')}.`, text: now.length === 1 ? 'One point alone is a chain as well.' : 'Any two of these can be compared.' }
      : { title: `Layer ${k}: ${N(now)}.`, text: now.length === 1 ? (k === 1 ? 'Nothing stands below it.' : 'When the lower layers are taken away, it alone is minimal.') : k === 1 ? 'Nothing stands below them, so no two of them can be compared.' : 'When the lower layers are taken away, these are minimal. No two of them can be compared.' }
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={<><span>Longest chain: {longestChain(o).length}</span><span>Largest antichain: {largestAntichain(o).length}</span></>}
      top={<Pick label="Order" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(i))} />}>
      <Desk box={box} two>
        <Hasse o={o} at={at} lines={covers(o).map(([a, b]) => ({ a, b, tone: chains && of(a) === of(b) && of(a) < k ? PAINT[of(a)] : end && !chains && proof.includes(a) && proof.includes(b) ? 'pick' : undefined }))}
          tones={Object.fromEntries(o.names.map((_, x) => [x, of(x) < k ? PAINT[of(x) % 6] : undefined]))} marks={end ? Object.fromEntries(proof.map((x) => [x, '★'])) : {}} label="The order, cut into parts" />
        <div className="lg-side">
          <div className="chip-seg" role="group" aria-label="Cut into"><button type="button" aria-pressed={!chains} onClick={() => mine(() => { setChains(false); setK(1) })}>Antichains</button><button type="button" aria-pressed={chains} onClick={() => mine(() => { setChains(true); setK(1) })}>Chains</button></div>
          <ol className="dz-parts">{parts.map((p, i) => <li key={i} data-tone={i < k ? PAINT[i % 6] : undefined}>{i < k ? p.map((x) => o.names[x]).join(chains ? ' < ' : ', ') : '…'}</li>)}</ol>
          <div className="chip-tries lg-left">
            <button type="button" disabled={k < 2} onClick={() => mine(() => setK(k - 1))}>Back</button>
            <button type="button" disabled={end} onClick={() => mine(() => setK(k + 1))}>{k < parts.length ? (chains ? 'Next chain' : 'Next layer') : 'Why not fewer?'}</button>
            <button type="button" disabled={k < 2} onClick={() => mine(() => setK(1))}>Start again</button>
          </div>
        </div>
      </Desk>
    </Shell>
  )
}
