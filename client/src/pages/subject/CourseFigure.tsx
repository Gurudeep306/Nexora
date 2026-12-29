/*
  A subject's map on its own page, above the chapters: one figure that shows
  where each chapter lives. Only subjects listed here have one.
*/
import { Suspense, useMemo } from 'react'
import { PageWait } from '@/components/page/Loading'
import { FigureByKind } from '@/motion/FigureByKind'
import type { FigureSpec } from '@/motion/figures.ts'
import type { BookChapter } from './subjectData'

const FIGURES: Record<string, { kind: string; view: string; title: string; hint: string }> = {
  cn: { kind: 'network', view: 'course/map', title: 'Where each chapter lives', hint: 'One small Internet, from your laptop to a web server. Go through the chapters step by step.' },
  dbms: { kind: 'database', view: 'course/map', title: 'Where each chapter works', hint: 'The way of one question, from people to the tables on the disk. Go through the chapters step by step.' },
  sql: { kind: 'sql', view: 'course/map', title: 'One question for each chapter', hint: 'Fifteen questions about the same trains and passengers, and the piece of SQL that answers each. Every answer is PostgreSQL’s own.' },
  coa: { kind: 'computer', view: 'course/map', title: 'Where each chapter lives', hint: 'One computer, opened up. Go through the chapters, or tap a part.' },
}

export function CourseFigure({ subject, chapters }: { subject: string; chapters: BookChapter[] }) {
  const f = FIGURES[subject]
  const spec = useMemo(() => f && ({ ...f, data: { chapters: chapters.map(({ id, n, title }) => ({ id, n, title })) } } as unknown as FigureSpec), [f, chapters])
  if (!spec) return null
  return (
    <section className="pm-card sj-figure" aria-label={f.title}>
      <Suspense fallback={<PageWait label="Drawing the map of the course" />}>
        <FigureByKind spec={spec} />
      </Suspense>
    </section>
  )
}
