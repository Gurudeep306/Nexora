/*
  The same photo made brighter twice on one clock: one pixel with each instruction, and several (docs/gate/coa/BEYOND.md,
  14-04). The pixels are real ones, read from one of the course's own pictures.
*/
import { useEffect, useRef, useState } from 'react'
import { useSteps } from '../kit/useSteps.ts'
import { Pick, PlayBar } from '../kit/Controls.tsx'
import './photo-lanes.css'

const [W, H] = [120, 80]
const MORE = 70
const lighter = (v: number) => Math.min(255, v + MORE)
/** Instructions done in one step of the clock. */
const PACE = 40

export default function PhotoLanes() {
  const root = useRef<HTMLElement>(null)
  const left = useRef<HTMLCanvasElement>(null)
  const right = useRef<HTMLCanvasElement>(null)
  const [px, setPx] = useState<number[] | null>(null)
  const [lanes, setLanes] = useState(8)
  const last = (W * H) / PACE
  const steps = useSteps(root, last, 90)
  const done = steps.at * PACE

  useEffect(() => {
    const img = new Image()
    let gone = false
    img.src = '/coa/old/switches.webp'
    img.decode().then(() => {
      if (gone) return
      const c = document.createElement('canvas')
      ;[c.width, c.height] = [W, H]
      const g = c.getContext('2d', { willReadFrequently: true })!
      // The valve with its glow and the transistor: the middle part of the picture.
      g.drawImage(img, 180, 150, 1080, 720, 0, 0, W, H)
      const d = g.getImageData(0, 0, W, H).data
      setPx(Array.from({ length: W * H }, (_, i) => Math.round(0.3 * d[i * 4] + 0.59 * d[i * 4 + 1] + 0.11 * d[i * 4 + 2])))
    }, () => {})
    return () => { gone = true }
  }, [])

  useEffect(() => {
    if (!px) return
    for (const [ref, w] of [[left, 1], [right, lanes]] as const) {
      const g = ref.current!.getContext('2d')!
      const im = g.createImageData(W, H)
      px.forEach((v, i) => { const q = i < done * w ? lighter(v) : v; im.data.set([q, q, q, 255], i * 4) })
      g.putImageData(im, 0, 0)
    }
  }, [px, done, lanes])

  const count = (w: number) => Math.min(W * H, done * w)
  const all = count(lanes) === W * H
  const at = Math.min(W * H - lanes, Math.max(0, (done - 1) * lanes))
  const mark = (w: number) => { const i = Math.min(W * H - w, Math.max(0, (done - 1) * w)); return done && count(w) < W * H ? { left: `${((i % W) / W) * 100}%`, top: `${(Math.floor(i / W) / H) * 100}%`, width: `${(w / W) * 100}%`, height: `${100 / H}%` } : undefined }
  return (
    <section className="lx pl" ref={root} aria-label="One photo, made brighter in two ways">
      <div className="lx-asks"><Pick label="Pixels in one instruction" value={lanes} onPick={(v) => { setLanes(v); steps.restart() }} options={[[4, '4'], [8, '8'], [16, '16']]} /></div>
      <div className="pl-two">
        {([[left, 1, 'One pixel each time'], [right, lanes, `${lanes} pixels each time`]] as const).map(([ref, w, name]) => {
          const m = mark(w)
          return (
            <figure key={name}>
              <div><canvas ref={ref} width={W} height={H} role="img" aria-label={`${name}: ${count(w)} of ${W * H} pixels done`} />{m && <i style={m} />}</div>
              <figcaption><b>{name}</b> <span>{count(w).toLocaleString('en')} of {(W * H).toLocaleString('en')} pixels</span></figcaption>
            </figure>
          )
        })}
      </div>
      <PlayBar steps={steps} last={last} unit="Step" />
      {px && (
        <div className="pl-lanes" style={{ gridTemplateColumns: `auto repeat(${lanes}, minmax(0, 1fr))` }} role="img" aria-label={`The last vector instruction: ${lanes} sums at once, such as ${px[at]} plus ${MORE} gives ${lighter(px[at])}`}>
          {([['old', (v: number) => v], [`+ ${MORE}`, () => MORE], ['new', lighter]] as const).map(([name, f], r) => [
            <span key={name}>{name}</span>,
            ...Array.from({ length: lanes }, (_, k) => { const v = f(px[at + k]); return <b key={name + k} style={r === 1 ? undefined : { background: `rgb(${v} ${v} ${v})`, color: v > 140 ? '#111' : '#fff' }}>{v}</b> }),
          ])}
        </div>
      )}
      <p className="lx-says" aria-live={steps.playing ? 'off' : 'polite'}>
        {all ? `The right photo is finished after ${((W * H) / lanes).toLocaleString('en')} instructions, the left one needs ${(W * H).toLocaleString('en')}.` : `Both have done ${done.toLocaleString('en')} instructions. On the right, each of them makes ${lanes} sums.`}
      </p>
    </section>
  )
}
