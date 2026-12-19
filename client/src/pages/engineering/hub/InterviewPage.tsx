/*
  Interview practice, /engineering/interview (phase P30; PRESENTATION.md §5,
  design/README.md "interview"): every drill of every lesson the learner can
  open, by module, each tied to its lesson. The ones not answered yet come
  first ("To practise"), then the ones answered ("Practise again"). A drill is
  answered inside its lesson, where the model answer and the scene are.
*/
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CircleCheck, MessagesSquare } from 'lucide-react'
import { BackButton } from '@/components/ui'
import { useInk } from '@/lib/ink'
import type { Lesson } from '@/engineering/lesson/rules'
import { engineeringHref } from '../href'
import { course } from '../player/courseContent'
import { LANG, useCourse } from './useCourse'
import '../ep.css'

interface Drill {
  lesson: Lesson
  question: string
  module: string
  id: string
  text: string
  done: boolean
}

export default function InterviewPage() {
  // Under Nexora Ink the breadcrumb and the phone top bar go back; no in-page Back.
  const ink = useInk()
  const { t, stations, progress, loading } = useCourse()
  const [drills, setDrills] = useState<Drill[] | null>(null)
  useEffect(() => {
    if (loading) return
    let live = true
    const open = stations.flatMap((s) => s.lessons.filter((l) => l.lesson).map((l) => ({ row: l, module: s.module.title })))
    Promise.all(
      open.map(async ({ row, module }) => {
        const bundle = await course.load(row.lesson!, LANG)
        return row.lesson!.drill.map((d) => ({
          lesson: row.lesson!,
          question: row.question,
          module,
          id: d,
          text: (bundle.blocks[`drill ${d}`] ?? '').trim(),
          done: !!progress?.lessons[row.id]?.drills.includes(d),
        }))
      }),
    ).then(
      (lists) => live && setDrills(lists.flat().filter((d) => d.text)),
      () => live && setDrills([]),
    )
    return () => {
      live = false
    }
  }, [stations, progress, loading])

  const todo = drills?.filter((d) => !d.done) ?? []
  const again = drills?.filter((d) => d.done) ?? []
  return (
    <div className="ep mx-auto w-full max-w-4xl px-4 pt-6">
      {!ink && (
        <div>
          <BackButton />
        </div>
      )}
      <header className="grid gap-2">
        <p className="ep-kicker">{t('eng.ui.home.title')}</p>
        <h1 className="ep-title">{t('eng.ui.hub.interview')}</h1>
        <p className="ep-lead">{t('eng.ui.interview.lead')}</p>
      </header>
      {!drills ? (
        <section className="ep-box" aria-busy="true" aria-label={t('eng.ui.interview.loading')}>
          {[0, 1, 2].map((i) => (
            <div key={i} className="ep-skeleton ep-row" aria-hidden="true" />
          ))}
        </section>
      ) : drills.length === 0 ? (
        <section className="ep-box ep-empty">
          <MessagesSquare className="size-6 text-text-muted" aria-hidden="true" />
          <p className="ep-row-q">{t('eng.ui.interview.empty')}</p>
        </section>
      ) : (
        <>
          {todo.length > 0 && <DrillList title={t('eng.ui.interview.todo', { count: todo.length })} drills={todo} t={t} />}
          {again.length > 0 && <DrillList title={t('eng.ui.interview.again', { count: again.length })} drills={again} t={t} />}
        </>
      )}
    </div>
  )
}

function DrillList({ title, drills, t }: { title: string; drills: Drill[]; t: ReturnType<typeof useCourse>['t'] }) {
  return (
    <section className="ep-box" aria-label={title}>
      <h2 className="ep-h2">{title}</h2>
      <ol className="ep-rows mt-2">
        {drills.map((d) => (
          <li key={`${d.lesson.id}-${d.id}`}>
            <Link to={engineeringHref({ lesson: d.lesson }, 'drill')} className="ep-row ep-row-link">
              <span className="ep-state" data-state={d.done ? 'done' : 'new'} aria-hidden="true">
                {d.done ? <CircleCheck className="size-4" /> : <MessagesSquare className="size-4" />}
              </span>
              <span className="min-w-0">
                <span className="ep-row-q block">{d.text}</span>
                <span className="ep-row-sub block">
                  <span className="ep-row-id mr-2">{d.lesson.id}</span>
                  {d.question} · {d.module}
                </span>
              </span>
              <span className="ep-row-sub">{t('eng.ui.interview.practise')}</span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  )
}
