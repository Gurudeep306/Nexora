/*
  A scene from everyday life that opens a lesson of chapter 4 or 5: people, phones
  and offices with the same problem the hosts will have. Every step is written in
  the figure file; whatever follows it in the lesson is computed.
*/
import { view, type Views } from '../../compiler/view.ts'
import { net, type Panel } from '../picture.ts'

interface Story {
  steps: { name: string; why: string; panels: Panel[]; result?: string }[]
}
export const storyViews: Views = {
  story: view<Story>({
    problems: (d) => (d.steps?.length >= 3 ? [] : ['a story needs at least three steps']),
    make: (d) => {
      const n = net('From everyday life')
      for (const s of d.steps) n.step(s.name, s.why, s.panels, { result: s.result })
      return n.done()
    },
  }),
}
