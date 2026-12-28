import { Suspense } from 'react'
import { pageLazy } from '@/lib/pageLazy'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useAgentPageContext } from '@/context/AgentContext'
import { useCrumbs } from '@/components/shell/crumbsStore'
import { courseTrail, topicBase } from '../content/courses'
import { useTopic } from './useTopic'
import { PageHeader } from '@/components/page/PageHeader'
import { ErrorRow } from '@/components/page/ErrorRow'
import { PageSkeleton } from '@/components/page/Skeletons'
import './learn-ink.css'

// The lesson through the one reader frame (03-learn §E), in its own chunk.
const InkTopicReader = pageLazy(() => import('./InkTopicReader'), { withParent: true })

/**
 * A topic, read page by page, in the one reader frame: the lesson list, the
 * lesson, "On this page" and previous/next. A page counts as read when you
 * reach its end (InkTopicReader).
 */
export default function TopicPage() {
  const { topic: topicId, page: pageId } = useParams()
  const { entry, topic, error } = useTopic(topicId)

  const pageIndex = topic ? Math.max(0, topic.pages.findIndex((p) => p.id === pageId)) : 0
  const page = topic?.pages[pageIndex]
  useAgentPageContext(
    topic && page
      ? { learnTopic: `${topic.title} · ${page.title}`, title: page.title }
      : { learnTopic: topicId ?? 'Learn' },
  )

  const base = topicBase(topicId ?? '')
  // The trail names the course, the topic and the page ("Your first Python… › Python as a calculator"), not the
  // address ("F python › Values").
  useCrumbs(topic && page ? [...courseTrail(topic.id), { label: topic.title, to: base }, { label: page.title }] : null)
  if (!entry) return <Navigate to="/courses" replace />
  if (!entry.load) return <BeingWritten title={entry.title} blurb={entry.blurb} back={base} />
  if (error) return <ErrorRow message={`Couldn't open this chapter: ${error}`} onRetry={() => window.location.reload()} className="lbi-page" />
  if (!topic || !page) return <PageSkeleton rows={8} className="lbi-page" />
  return (
    <Suspense fallback={<PageSkeleton rows={8} className="lbi-page" />}>
      <InkTopicReader key={topic.id} topic={topic} pageIndex={pageIndex} />
    </Suspense>
  )
}

/** A chapter on the syllabus that is not written yet: say so plainly, rather
 *  than sending the reader somewhere else without a word. The page header
 *  (title, one fact), the blurb as the lead, one sentence and two plain links. */
function BeingWritten({ title, blurb, back }: { title: string; blurb?: string; back: string }) {
  const course = back.replace(/\/[^/]*$/, '') || '/courses'
  return (
    <div className="lbi-page">
      <PageHeader title={title} fact="Being written" />
      {blurb && <p className="lbi-lead">{blurb}</p>}
      <p className="lbi-body">This chapter is on the syllabus but its lessons are not out yet. The written chapters are ready to read now.</p>
      <p className="lbi-links">
        <Link to={course} className="lbi-link">
          See the chapters that are ready
        </Link>
        <Link to="/problems" className="lbi-link">
          Practise problems
        </Link>
      </p>
    </div>
  )
}
