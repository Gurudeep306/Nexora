/*
  Stories: a real place, or the first simple idea and how it fails, told on the
  map before the lesson names anything (docs/gate/cn/TEACHING.md). The figure
  file holds the whole story, so a lesson needs no code for one. Numbers that a
  protocol works out do not belong here: those come from a rules file.
*/
import { view, type Views } from '../../compiler/view.ts'
import { net, type MapLink, type MapNode, type MapPacket, type Panel, type Tone } from '../picture.ts'

interface Beat {
  title: string
  why: string
  /** What this step has shown, in a few words. */
  result?: string
  packets?: MapPacket[]
  tones?: Record<string, Tone>
  /** A small line under a machine. It stays until another step changes it; "" takes it away. */
  notes?: Record<string, string>
  /** By "a>b": what is special about a link on this step. */
  links?: Record<string, Partial<Omit<MapLink, 'a' | 'b'>>>
  focus?: string[]
  /** A second panel beside or under the map: a table, bits, a header. The same id on every step that has it. */
  panels?: Panel[]
}
interface Story {
  nodes: Omit<MapNode, 'tone' | 'note'>[]
  links: MapLink[]
  steps: Beat[]
  turn?: false
}

/** The Databases course tells its stories the same way, under its own name (../../database/views/story.ts). */
export const stories = (write: typeof net): Views => ({
  tell: view<Story>({
    problems: (d) => {
      const out: string[] = []
      const ids = new Set(d.nodes.map((n) => n.id))
      d.steps.forEach((s, i) => {
        for (const k of [...Object.keys(s.notes ?? {}), ...Object.keys(s.tones ?? {}), ...(s.focus ?? [])]) if (!ids.has(k)) out.push(`step ${i + 1}: there is no “${k}”`)
        for (const k of Object.keys(s.links ?? {})) if (!d.links.some((l) => k === `${l.a}>${l.b}`)) out.push(`step ${i + 1}: there is no link “${k}”`)
      })
      return out
    },
    make: (d) => {
      const n = write(d.steps[0].title)
      let notes: Record<string, string> = {}
      for (const s of d.steps) {
        notes = { ...notes, ...s.notes }
        n.step(s.title, s.why, [
          {
            id: 'map', kind: 'map', turn: d.turn,
            nodes: d.nodes.map((m) => ({ ...m, note: notes[m.id] || undefined, tone: s.tones?.[m.id] })),
            links: d.links.map((l) => ({ ...l, ...s.links?.[`${l.a}>${l.b}`] })),
            packets: s.packets, focus: s.focus,
          },
          ...(s.panels ?? []),
        ], { result: s.result })
      }
      return n.done()
    },
  }),
})
export const views = stories(net)
