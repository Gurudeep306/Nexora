/*
  The figure on the subject's own page (pages/subject/CourseFigure.tsx): the way of one question from the reader to the disk and back,
  and for each chapter the place where it works. The page gives the chapters, so numbers and titles are those of the course.
*/
import { view, type Views } from '../../compiler/view.ts'
import type { MapLink, MapNode } from '../../network/picture.ts'
import { db } from '../picture.ts'

const NODES: MapNode[] = [
  { id: 'people', part: 'person', name: 'People', at: [0, 1] },
  { id: 'design', part: 'file', name: 'Design', at: [1, 0] },
  { id: 'query', part: 'laptop', name: 'Question', at: [1, 1] },
  { id: 'plan', part: 'host', name: 'Planner', at: [2, 1] },
  { id: 'log', part: 'file', name: 'Log', at: [3, 0] },
  { id: 'engine', part: 'server', name: 'Transactions', at: [3, 1] },
  { id: 'index', part: 'dns', name: 'Index', at: [4, 0] },
  { id: 'data', part: 'database', name: 'Tables', at: [4, 1] },
]
const LINKS: MapLink[] = [
  { a: 'people', b: 'design' }, { a: 'people', b: 'query' }, { a: 'query', b: 'plan' }, { a: 'plan', b: 'engine' },
  { a: 'engine', b: 'log' }, { a: 'engine', b: 'data' }, { a: 'index', b: 'data' },
]
/** The question that the chapter answers, and where. */
const PLACES: Record<string, { asks: string; at: string }> = {
  'why-databases': { asks: 'Why not simply keep everything in files?', at: 'people' },
  'er-model': { asks: 'What has to be stored, and how does it hang together? Draw it before any table exists.', at: 'design' },
  'relational-model': { asks: 'How does a drawing become tables, and what keeps their rows true?', at: 'data' },
  'relational-algebra': { asks: 'Six small operations on tables. How do they answer any question together?', at: 'query' },
  'relational-calculus': { asks: 'Say only what you want, and not how to get it. When do both ways say the same?', at: 'query' },
  sql: { asks: 'How do you ask a real database, and what does it do with rows that have no value?', at: 'query' },
  'functional-dependencies': { asks: 'Which value fixes which other one, and what is the key of a table?', at: 'design' },
  'normal-forms': { asks: 'One fact stands in ten rows and changes in nine. How must the table be cut?', at: 'design' },
  storage: { asks: 'A disk only hands out whole blocks. How do rows lie in them?', at: 'data' },
  indexing: { asks: 'One row among millions, found in four steps. What stands in between?', at: 'index' },
  'query-processing': { asks: 'Ten ways lead to one answer. Which is the cheapest?', at: 'plan' },
  transactions: { asks: 'Two people change the same row at once. When is the result still right?', at: 'engine' },
  'concurrency-control': { asks: 'Who must wait for whom, and what if both wait?', at: 'engine' },
  recovery: { asks: 'The power fails in the middle of a transfer. Which half is still true?', at: 'log' },
  revision: { asks: 'Every formula, every trick, and three timed tests.', at: 'people' },
  'inside-postgresql': { asks: 'Extra. One query runs in a real database: who works on it, one after the other?', at: 'plan' },
  'slow-queries': { asks: 'Extra. A query is slow. What does the plan say, and what makes it fast?', at: 'plan' },
  'crashes-many-users': { asks: 'Extra. How does a real database let many people read and write, and survive a crash?', at: 'log' },
  'many-machines': { asks: 'Extra. One machine is not enough. What do more machines cost?', at: 'data' },
  'sql-or-nosql': { asks: 'Extra. When do keys, documents, graphs or vectors serve better than tables?', at: 'data' },
}
const slug = (id: string) => id.replace(/^\d\d-/, '')
export const placed = (id: string) => slug(id) in PLACES

export const views: Views = {
  map: view<{ chapters: { id: string; n: number; title: string }[] }>({
    problems: (d) => (d.chapters.some((c) => placed(c.id)) ? [] : ['no chapter has a place on the map']),
    make: (d) => {
      const n = db('Where each chapter works')
      // The stage takes 14 steps: the chapters on each step are those the page has, neighbours that share a place may share a step.
      const here = d.chapters.filter((c) => placed(c.id))
      const steps: (typeof here)[] = []
      for (const c of here) {
        const last = steps.at(-1)
        if (last && here.length > 14 && last.length < 3 && PLACES[slug(last[0].id)].at === PLACES[slug(c.id)].at) last.push(c)
        else steps.push([c])
      }
      for (const group of steps) {
        const p = PLACES[slug(group[0].id)]
        n.step(group.map((c) => c.title).join(' · '), group.map((c) => PLACES[slug(c.id)].asks).join(' '), [
          { id: 'map', kind: 'map', nodes: NODES.map((m) => ({ ...m, tone: m.id === p.at ? 'now' : undefined, note: m.id === p.at ? `Chapter ${group.map((c) => c.n).join(', ')}` : undefined })), links: LINKS },
        ])
      }
      return n.done()
    },
  }),
}
