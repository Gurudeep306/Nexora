import { useMemo, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { useAgentPageContext } from '@/context/AgentContext'
import { codeKey, isDone, qKey, useProgress } from '../progress'
import { KIND_LABEL, type Question, type QuestionKind } from '../questions/types'
import { useTopic } from './useTopic'
import { LocalQuestion } from './pl/LocalQuestion'
import { PackProvider } from './pl/packs'
import { PageHeader as InkPageHeader } from '@/components/page/PageHeader'
import { ErrorRow } from '@/components/page/ErrorRow'
import { PageSkeleton } from '@/components/page/Skeletons'
import { Empty } from '@/components/page/Empty'
import { Segmented } from '@/components/sc/segmented'
import { Dropdown } from '@/components/sc/dropdown'
import './learn-ink.css'

type Status = 'all' | 'todo' | 'done'

/** A topic's whole question bank, with filters by kind, page, difficulty and status. */
export default function PracticePage() {
  const { topic: topicId } = useParams()
  const { entry, topic, error } = useTopic(topicId)
  const { items } = useProgress()
  const [kind, setKind] = useState<QuestionKind | 'all'>('all')
  const [diff, setDiff] = useState<Question['difficulty'] | 'all'>('all')
  const [page, setPage] = useState<string>('all')
  const [status, setStatus] = useState<Status>('all')
  useAgentPageContext({
    learnTopic: `${topic?.title ?? topicId ?? 'Topic'} · question bank`,
    filters: [kind !== 'all' && `kind ${kind}`, diff !== 'all' && `difficulty ${diff}`, page !== 'all' && `page ${page}`, status !== 'all' && status].filter(Boolean).join(', ') || undefined,
  })

  const doneOf = (q: Question) => isDone(items[q.kind === 'code' ? codeKey(q.slug) : qKey(q.id)])
  const list = useMemo(
    () =>
      (topic?.questions ?? []).filter(
        (q) =>
          (kind === 'all' || q.kind === kind) &&
          (diff === 'all' || q.difficulty === diff) &&
          (page === 'all' || q.page === page) &&
          (status === 'all' || (status === 'done') === doneOf(q)),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [topic, kind, diff, page, status, items],
  )

  if (!entry?.load) return <Navigate to="/courses" replace />
  if (error) return <ErrorRow message={`Couldn't open this question bank: ${error}`} onRetry={() => window.location.reload()} className="lbi-page" />
  if (!topic) return <PageSkeleton rows={8} className="lbi-page" />

  const kinds = [...new Set(topic.questions.map((q) => q.kind))]
  const total = topic.questions.length
  const done = topic.questions.filter(doneOf).length

  // The page header (title, one fact; the breadcrumb goes back), one filter row
  // from the kit, then the questions. Filters stay in the page; the list is the content.
  return (
    <div className="lbi-page">
      <InkPageHeader title={`${topic.title}: question bank`} fact={`${total} questions · ${done} done`} />
      <div className="lbi-filters" role="group" aria-label="Filter the questions">
        <Segmented
          size="sm"
          label="Type"
          value={kind}
          onValueChange={setKind}
          options={[{ value: 'all' as const, label: 'All types' }, ...kinds.map((k) => ({ value: k, label: KIND_LABEL[k] }))]}
        />
        <Segmented
          size="sm"
          label="Level"
          value={diff}
          onValueChange={setDiff}
          options={[
            { value: 'all', label: 'All levels' },
            { value: 'easy', label: 'Easy' },
            { value: 'medium', label: 'Medium' },
            { value: 'hard', label: 'Hard' },
          ]}
        />
        <Segmented
          size="sm"
          label="Status"
          value={status}
          onValueChange={setStatus}
          options={[
            { value: 'all', label: 'All' },
            { value: 'todo', label: 'To do' },
            { value: 'done', label: 'Done' },
          ]}
        />
        <Dropdown size="sm" value={page} onChange={(e) => setPage(e.target.value)} aria-label="Show questions from" className="lbi-page-pick">
          <option value="all">All pages</option>
          {topic.pages.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </Dropdown>
        <span className="lbi-num lbi-shown" aria-live="polite">
          {list.length} shown
        </span>
      </div>
      {list.length ? (
        <PackProvider topic={topic.id}>
          <div className="lbi-list">
            {list.map((q, i) => (
              <LocalQuestion key={q.id} q={q} index={i + 1} titleAs="h2" />
            ))}
          </div>
        </PackProvider>
      ) : (
        <Empty
          kind="no-results"
          title="No questions match these filters"
          onClear={() => {
            setKind('all')
            setDiff('all')
            setPage('all')
            setStatus('all')
          }}
        />
      )}
    </div>
  )
}
