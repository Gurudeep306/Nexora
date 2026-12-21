/*
  A written lesson: /courses/<subject>/<lesson> (old /gate/notes/… addresses redirect).

  Loads the lesson and its subject's chapter list, then draws it through the
  one reader frame (InkNotesReader, its own chunk; 03-learn §E): the lesson
  list, the lesson, "On this page", highlights, Listen, video explanations,
  past questions and the earned finish. Study state lives in
  src/gate/notes/progress.ts.
*/
import { Suspense } from 'react'
import { pageLazy } from '@/lib/pageLazy'
import { Link, useParams } from 'react-router-dom'
import { useLesson, useSubjectTree } from '@/gate/notes/api'
import { useNotesLang } from '@/gate/notes/lang'
import { EmptyState } from '@/components/sc/empty-state'
import { Button } from '@/components/sc/button'
import { PageSkeleton } from '@/components/page/Skeletons'
import '@/learn/ui/learn-ink.css'

const InkNotesReader = pageLazy(() => import('./InkNotesReader'), { withParent: true })

export default function NotesLessonPage() {
  const { subject = '', lesson = '' } = useParams()
  const lang = useNotesLang()
  const r = useLesson(subject, lesson, lang)
  const tree = useSubjectTree(subject)
  const data = r.data && r.data.lesson.id === lesson ? r.data : null

  if (r.error && !data) {
    const missing = /404|unknown/i.test(r.error)
    return (
      // A lesson lives in Courses: no GATE frame around it, a way back to its subject.
      <div className="lbi-page">
        <h1 className="sr-only">{missing ? 'Lesson not found' : "Couldn't load this lesson"}</h1>
        <EmptyState
          kind={missing ? 'no-results' : 'error'}
          title={missing ? 'Lesson not found' : "Couldn't load this lesson"}
          description={missing ? 'It may have moved or been renamed. Its subject lists every lesson.' : r.error}
          onRetry={missing ? undefined : () => window.location.reload()}
          action={
            missing ? (
              <Button render={<Link to={`/courses/${encodeURIComponent(subject)}`} />}>Open the subject</Button>
            ) : undefined
          }
        />
      </div>
    )
  }
  if (!data) return <PageSkeleton rows={8} className="lbi-page" />
  return (
    <Suspense fallback={<PageSkeleton rows={8} className="lbi-page" />}>
      <InkNotesReader data={data} chapters={tree.data?.chapters ?? null} />
    </Suspense>
  )
}
