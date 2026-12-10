/*
  The Studio canvas as Nexora Motion frames (VISUALS.md §7.2): each block is
  drawn with its illustration (motion/parts.tsx), in its state for that
  moment of the run (idle, busy, overloaded, failed), and links carrying
  requests show dots moving along them, denser when the rate is higher. A
  design that has not run is one still frame. Every frame has its sentences
  for the step list (UX.md §5), so the canvas can be read without the
  picture and without colour.
*/
import { motion } from '../../../motion/record.ts'
import type { Frame as MotionFrame } from '../../../motion/model.ts'
import type { PartKind } from '../../../motion/parts.tsx'
import type { Translator } from '../../i18n/t.ts'
import type { Catalog, StudioDesign } from '../../studio/design.ts'
import type { Grid } from '../../studio/layout.ts'
import { STATES } from '../grammar.ts'
import type { StudioRun } from '../../studio/run.ts'

export interface StudioScene {
  frames: MotionFrame[]
  /** a title per frame (the step bar) */
  titles: string[]
  /** what each frame shows, as sentences */
  lines: string[][]
}

export function studioScene(t: Translator, cat: Catalog, d: StudioDesign, grid: Grid, run: StudioRun | null): StudioScene {
  const m = motion({ id: 'eng-studio', eyebrow: '', title: '' })
  const sys = m.system('studio')
  const name = (id: string) => d.blocks.find((b) => b.id === id)?.name ?? id
  const kindOf = (id: string) => t(`eng.ui.design.block.${d.blocks.find((b) => b.id === id)?.type ?? 'server'}`)
  for (const b of d.blocks) sys.part(b.id, cat.blocks[b.type].art as PartKind, b.name, grid[b.id] ?? [0, 0])
  for (const l of d.links) sys.connect(l.from, l.to, { dashed: d.blocks.find((b) => b.id === l.from)?.type === 'replica' })
  const titles: string[] = []
  const lines: string[][] = []
  if (!run || !run.frames.length) {
    m.step(d.blocks.length ? t('eng.ui.design.canvas.label', { count: d.blocks.length }) : t('eng.ui.design.canvas.empty'))
    titles.push(d.blocks.length ? t('eng.ui.design.canvas.label', { count: d.blocks.length }) : t('eng.ui.design.canvas.empty'))
    lines.push(d.links.map((l) => t('eng.ui.design.build.link-row', { from: name(l.from), to: name(l.to) })))
    return { frames: m.done().frames, titles, lines }
  }
  run.frames.forEach((f, i) => {
    for (const b of d.blocks) sys.load(b.id, f.loads[b.id] ?? 'idle')
    d.links.forEach((l) => sys.traffic(l.from, l.to, 0))
    for (const fl of f.flows) {
      const l = d.links[fl.link]
      sys.traffic(l.from, l.to, fl.rate, fl.tone === 'error' ? STATES.blocked.tone : STATES.current.tone)
    }
    const title = `${t('eng.ui.design.canvas.at', { seconds: Math.round(f.t * 10) / 10 })} · ${t('eng.ui.design.canvas.frame', { frame: i + 1, total: run.frames.length })}`
    m.step(title)
    titles.push(title)
    const said: string[] = []
    for (const b of d.blocks) {
      const p = f.parts[b.id]
      said.push(t('eng.ui.design.steps.part', { name: b.name, kind: kindOf(b.id), load: t(`eng.ui.design.load.${f.loads[b.id] ?? 'idle'}`), queue: p?.queue ?? 0, busy: p?.busy ?? 0 }))
    }
    for (const fl of f.flows) {
      const l = d.links[fl.link]
      said.push(t(fl.tone === 'error' ? 'eng.ui.design.steps.refused' : 'eng.ui.design.steps.flow', { from: name(l.from), to: name(l.to) }))
    }
    if (!f.flows.length) said.push(t('eng.ui.design.steps.quiet'))
    lines.push(said)
  })
  return { frames: m.done().frames, titles, lines }
}
