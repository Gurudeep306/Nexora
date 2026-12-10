/*
  The Project map's pictures (UX.md §4, ENGINES.md §8), drawn by Nexora
  Motion's `filemap`: files as solid boxes in their layer's band, imports as
  quiet lines, and

  - `flowFrames`: the live path, one picture per hop of the run (the line
    of the current hop in the accent colour with its number, the hops
    before it settled, the file the call is in lit);
  - `impactFrame`: "What breaks if I change this?", the file chosen and
    every file that depends on it, directly or through others, lit as at
    risk, with the lines the change travels along.

  Every file is in every picture, so nothing moves between steps; only
  colours change. Block ids are `mf:<path>`.
*/
import type { Frame } from '../../../motion/model.ts'
import { motion, type FilemapApi, type Motion } from '../../../motion/record.ts'
import type { Translator } from '../../i18n/t.ts'
import type { Hop, Impact, StaticMap } from '../../engines/map/core/types.ts'
import { LAYERS } from '../../engines/map/core/types.ts'
import { STATES } from '../grammar.ts'

export const fileBlock = (path: string) => `mf:${path}`
export const pathOfBlock = (id: string) => (id.startsWith('mf:') ? id.slice(3) : null)

/** The map at rest: every file in its band, every import a quiet line. */
function base(map: StaticMap, t: Translator): { m: Motion; fm: FilemapApi } {
  const m = motion({ id: 'eng-map', eyebrow: '', title: '' })
  const fm = m.filemap(
    'map',
    LAYERS.map((id) => ({ id, label: t(`eng.ui.map.layer.${id}`) })),
  )
  for (const layer of LAYERS) for (const f of map.files) if (f.layer === layer) fm.file(f.path, layer, { id: fileBlock(f.path) })
  for (const e of map.edges) fm.imports(fileBlock(e.from), fileBlock(e.to))
  return { m, fm }
}

/** The title of a hop's step: "3. placeOrder in services/orders.js". */
export function hopTitle(h: Hop, t: Translator): string {
  return t('eng.ui.map.hop', { n: h.n, fn: h.to.fn || t('eng.ui.map.unnamed'), file: h.to.file })
}

/** The map at rest, then one picture per hop of the live path. */
export function flowFrames(map: StaticMap, hops: readonly Hop[], t: Translator): { frames: Frame[]; titles: string[] } {
  const { m, fm } = base(map, t)
  const titles: string[] = [t('eng.ui.map.at-rest')]
  m.step(titles[0])
  let lastLine: string | null = null
  let lastFile: string | null = null
  for (const h of hops) {
    if (lastLine) m.links[lastLine].tone = STATES.done.tone
    if (lastFile) m.block(lastFile).tone = STATES.done.tone
    const to = fileBlock(h.to.file)
    if (!m.blocks[to]) continue
    lastLine = h.from && h.from.file !== h.to.file && m.blocks[fileBlock(h.from.file)] ? fm.hop(fileBlock(h.from.file), to, h.n, STATES.current.tone) : null
    m.block(to).tone = STATES.current.tone
    lastFile = to
    const title = hopTitle(h, t)
    titles.push(title)
    m.step(title)
  }
  return { frames: m.done().frames, titles }
}

/** "What breaks if I change this?": the file, and everything that depends on it, lit. */
export function impactFrame(map: StaticMap, impact: Impact, t: Translator): { frames: Frame[]; titles: string[] } {
  const { m, fm } = base(map, t)
  const at = fileBlock(impact.file)
  if (m.blocks[at]) m.block(at).tone = STATES.changed.tone
  const hit = new Set([impact.file, ...impact.direct, ...impact.indirect.map((x) => x.file)])
  for (const f of [...impact.direct, ...impact.indirect.map((x) => x.file)]) if (m.blocks[fileBlock(f)]) m.block(fileBlock(f)).tone = STATES.risk.tone
  // The lines a change travels along: an import between two files that are both at risk (or the file itself).
  for (const e of map.edges) if (hit.has(e.from) && hit.has(e.to)) fm.hop(fileBlock(e.from), fileBlock(e.to), 0, STATES.risk.tone)
  for (const l of Object.values(m.links)) if (l.label === '0') delete l.label
  const n = impact.direct.length + impact.indirect.length
  const title = t('eng.ui.map.impact-title', { file: impact.file, n })
  m.step(title)
  return { frames: m.done().frames, titles: [title] }
}
