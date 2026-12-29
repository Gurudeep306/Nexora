/*
  The figure on the course's own page (pages/subject/CourseFigure.tsx): for each chapter one question about the train
  bookings, the piece of SQL that the chapter adds, and PostgreSQL's answer. The page gives the chapters, so numbers
  and titles are always those of the course.
*/
import { view, type Views } from '../../compiler/view.ts'
import { net } from '../../network/picture.ts'
import { ANSWERS } from '../course.gen.ts'
import { QUESTIONS } from '../course.ts'
import { statement, table, tidy } from '../tables.ts'

const slug = (id: string) => id.replace(/^\d\d-/, '')
export const placed = (id: string) => slug(id) in QUESTIONS && slug(id) in ANSWERS

export const views: Views = {
  map: view<{ chapters: { id: string; n: number; title: string }[] }>({
    problems: (d) => (d.chapters.some((c) => placed(c.id)) ? [] : ['no chapter has a question']),
    make: (d) => {
      const f = net('One question for each chapter', 'SQL')
      for (const c of d.chapters.filter((x) => placed(x.id))) {
        const q = QUESTIONS[slug(c.id)]
        const a = ANSWERS[slug(c.id)]
        const t = table('answer', a, 'answer')
        f.step(c.title, q.asks, [
          statement('q', tidy(q.sql), q.lit),
          { id: 'rel', kind: 'rel', beside: true, tables: [{ ...t, rows: t.rows.map((r, i) => ({ ...r, id: `${c.id}-${i}` })) }] },
        ], { result: `Chapter ${c.n}` })
      }
      return f.done()
    },
  }),
}
