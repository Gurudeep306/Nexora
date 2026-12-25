/*
  A subject's map on its own page, above the chapters: one figure that shows
  where each chapter lives. Only subjects listed here have one.
*/
import { Suspense, useMemo } from 'react'
import { PageWait } from '@/components/page/Loading'
import { FigureByKind } from '@/motion/FigureByKind'
import type { FigureSpec } from '@/motion/figures.ts'
import type { BookChapter } from './subjectData'

const FIGURES: Record<string, { view: string; title: string; hint: string }> = {
  cn: { view: 'course/map', title: 'Where each chapter lives', hint: 'One small Internet, from your laptop to a web server. Go through the chapters step by step.' },
}

export function CourseFigure({ subject, chapters }: { subject: string; chapters: BookChapter[] }) {
  const f = FIGURES[subject]
  const spec = useMemo(() => f && ({ kind: 'network', ...f, data: { chapters: chapters.map(({ id, n, title }) => ({ id, n, title })) } } as unknown as FigureSpec), [f, chapters])
  if (!spec) return null
  return (
    <section className="pm-card sj-figure" aria-label={f.title}>
      <Suspense fallback={<PageWait label="Drawing the map of the course" />}>
        <FigureByKind spec={spec} />
      </Suspense>
    </section>
  )
}
