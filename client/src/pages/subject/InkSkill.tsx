/*
  The skill page under Nexora Ink (docs/redesign/03-learn.md §F; T2, small):
  one skill — what it is, how well you know it (the level in words and the
  four-segment meter), what moves it, and one Continue. Below: the lessons
  that teach it, its past GATE questions, and your notes on it; at the side,
  what it needs and what it leads to. Test out and flashcards open over the
  page. No bloom, ring, dial, lock or zone colour.

  As before, a skill with written lessons opens them in the reader; this
  page is its card (?card=1, the reader's "Skill" link and the Skills tab).
*/
import { useMemo, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { PageHeader } from '@/components/page/PageHeader'
import { BookTemplate } from '@/components/page/templates'
import { ErrorRow } from '@/components/page/ErrorRow'
import { Button } from '@/components/sc/button'
import { DropdownMenuItem } from '@/components/sc/dropdown-menu'
import { Dialog, DialogContent, DialogTitle } from '@/components/sc/dialog'
import { Sheet, SheetBody, SheetContent, SheetHeader, SheetTitle } from '@/components/sc/sheet'
import { Textarea } from '@/components/sc/textarea'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/sc/collapsible'
import { IndexRow, IndexRowSkeleton, LevelMeter } from '@/components/learn-kit'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { useViewport } from '@/components/shell/useViewport'
import { useAgentPageContext } from '@/context/AgentContext'
import { useVoiceAction } from '@/voice/actions/useVoiceAction'
import { subjectHref } from '@/components/nexus/course'
import { Flashcards, TestOut } from '@/components/nexus/NodeExtras'
import type { NodeContentData } from '@/components/nexus/NodeContent'
import type { NexusNode, NexusPyqsResponse } from '@/components/nexus/types'
import { progressOf, useNotesProgress } from '@/gate/notes/progress'
import { levelOf, movesLine, pyqTitle } from './subjectData'
import type { SubjectData } from './useSubject'
import { SubjectSkeleton } from './SubjectSkeleton'

type Note = { note: string; bookmarked: boolean }

export default function InkSkill({ subject, node: nodeId, data }: { subject: string; node: string; data: SubjectData }) {
  const { nexus, isDsa } = data
  const location = useLocation()
  const wantsCard = new URLSearchParams(location.search).get('card') === '1'
  const node = nexus?.nodes.find((n) => n.id === nodeId) ?? null
  const key = `${subject}:${nodeId}`
  const content = useApi<NodeContentData>(() => api.get<NodeContentData>(`/api/nexus/content/${subject}/${nodeId}`), [subject, nodeId], { cacheKey: `nexus:content:${key}` })
  const notesProgress = useNotesProgress('*')

  const lessons = useMemo(() => {
    return (content.data?.lessons ?? []).map((l) => {
      const m = /^\/courses\/([^/]+)\/([^/?#]+)/.exec(l.href)
      const p = m && l.readable ? progressOf(notesProgress, m[1], m[2]) : null
      return { ...l, done: !!p?.completed, started: (p?.scrollPct ?? 0) > 0 }
    })
  }, [content.data, notesProgress])

  if (!nexus) return data.error ? <ErrorRow message={`Couldn't load this skill. ${data.error}`} onRetry={data.refetch} /> : <SubjectSkeleton />
  if (!node) return <Navigate to={subjectHref({ id: subject, engine: isDsa ? 'dsa' : null })} replace />
  // A subject with nothing written yet has no lesson pages: its page says Coming soon (owner, 2026-12-18).
  if (!isDsa && !data.notesId) return <Navigate to={subjectHref({ id: subject, engine: null })} replace />

  // A skill with written lessons opens the first unfinished one in the reader (unless the card is asked for).
  const readable = lessons.filter((l) => l.readable)
  const readFirst = readable.find((l) => !l.done) ?? readable[0]
  if (!wantsCard && readFirst && content.data) return <Navigate to={readFirst.href} replace />
  if (!wantsCard && !content.data && content.loading && !isDsa) return <SubjectSkeleton />

  return <SkillCard subject={subject} node={node} data={data} content={content.data} contentLoading={content.loading} lessons={lessons} />
}

function SkillCard({
  subject,
  node,
  data,
  content,
  contentLoading,
  lessons,
}: {
  subject: string
  node: NexusNode
  data: SubjectData
  content: NodeContentData | null
  contentLoading: boolean
  lessons: (NodeContentData['lessons'][number] & { done: boolean; started: boolean })[]
}) {
  const { nexus, isDsa, cluster } = data
  const navigate = useNavigate()
  const viewport = useViewport()
  const subjRef = { id: subject, engine: isDsa ? ('dsa' as const) : null }
  const nodes = nexus!.nodes
  const level = levelOf(node)
  const needs = node.requires.map((id) => nodes.find((n) => n.id === id)).filter((n): n is NexusNode => !!n)
  const leads = nodes.filter((n) => n.requires.includes(node.id))
  const readable = lessons.filter((l) => l.readable)
  const next = readable.find((l) => l.started && !l.done) ?? readable.find((l) => !l.done) ?? null
  const moves = movesLine({ dsa: isDsa, target: node.target, solved: node.solved, lessonsLeft: readable.filter((l) => !l.done).length, completed: node.completed })
  const pyqs = useApi<NexusPyqsResponse>(() => api.get<NexusPyqsResponse>(`/api/nexus/pyqs/${subject}/${node.id}`), [subject, node.id], { cacheKey: `nexus:pyqs:${subject}:${node.id}`, skip: !!isDsa })
  const [testing, setTesting] = useState(false)
  const [cards, setCards] = useState(false)
  const [said, setSaid] = useState<string | null>(null)

  const primary = next ? (
    <Button variant="primary" onClick={() => navigate(next.href)} aria-label={`${next.started ? 'Continue' : 'Start with'}: ${next.title}`}>
      {next.started ? 'Continue' : 'Start'}
    </Button>
  ) : isDsa && !node.completed ? (
    <Button variant="primary" onClick={() => navigate('/problems')}>
      Practise
    </Button>
  ) : null

  const flash = content?.cards?.length
    ? content.cards
    : content
      ? [{ front: `What does ${node.name} cover?`, back: content.summary }, ...content.topics.map((t) => ({ front: `${t}: say it in a sentence.`, back: `Part of ${node.name}: ${content.summary}` }))]
      : []

  const markReview = async () => {
    try {
      const r = await api.post<{ added: number }>(`/api/nexus/review/${subject}/${node.id}`)
      setSaid(`Added ${r.added} question${r.added === 1 ? '' : 's'} to your review queue.`)
    } catch {
      setSaid("Couldn't add this lesson to your review queue. Try again.")
    }
  }

  const menu = (
    <>
      {!isDsa && <DropdownMenuItem onClick={() => setTesting(true)}>Test out</DropdownMenuItem>}
      {flash.length > 0 && <DropdownMenuItem onClick={() => setCards(true)}>Flashcards</DropdownMenuItem>}
      {data.signedIn && !isDsa && <DropdownMenuItem onClick={markReview}>Mark for review</DropdownMenuItem>}
      <DropdownMenuItem onClick={() => navigate(subjectHref(subjRef) + '?view=lessons')}>All lessons in {nexus!.subject?.short ?? nexus!.subject?.name}</DropdownMenuItem>
    </>
  )

  useVoiceAction(!isDsa ? { id: 'skill.testout', title: 'Test out of this lesson', group: 'Lesson', say: { en: ['test out of this lesson', 'test out of this skill', 'test out'], hi: ['टेस्ट आउट करो'] }, risk: 'safe', run: () => setTesting(true) } : null)
  useAgentPageContext({
    label: `${nexus!.subject?.short ?? subject} · ${node.name}`,
    visibleText: `Lesson: ${node.name}. Level: ${level.word}.${moves ? ` ${moves}` : ''}`,
  })

  const side = (
    <>
      <SkillLinks title="Needs" list={needs} subjRef={subjRef} empty="Nothing before this one." />
      <SkillLinks title="Leads to" list={leads} subjRef={subjRef} empty="Nothing after this one yet." />
    </>
  )
  const wide = viewport === 'wide'

  return (
    <BookTemplate
      className="sj sj-skill-page"
      header={
        <>
          <PageHeader title={node.name} fact={content?.summary || node.desc || undefined} primary={primary} menu={menu} />
          <div className="sj-level-block">
            {data.signedIn ? (
              <p className="sj-level-line">
                <LevelMeter filled={level.filled} />
                <span className="sj-level-word">{level.word}</span>
                {level.next && <span className="sj-muted"> · next: {level.next}</span>}
              </p>
            ) : (
              <p className="sj-note">
                <Link to="/auth" className="sj-link">
                  Sign in
                </Link>{' '}
                to track this lesson.
              </p>
            )}
            {data.signedIn && moves && <p className="sj-note">{moves}</p>}
            {said && (
              <p className="sj-note" role="status">
                {said}
              </p>
            )}
          </div>
        </>
      }
      rail={wide ? side : undefined}
    >
      {!wide && (
        <Collapsible className="sj-prereq">
          <CollapsibleTrigger className="sj-prereq-trigger">Prerequisites and what comes next</CollapsibleTrigger>
          <CollapsibleContent>{side}</CollapsibleContent>
        </Collapsible>
      )}

      <section className="sj-sec" aria-labelledby="sj-lessons">
        <h2 id="sj-lessons" className="sj-h2">
          Lessons
        </h2>
        {contentLoading && !content ? (
          <ol className="lk-index">
            <IndexRowSkeleton />
            <IndexRowSkeleton />
          </ol>
        ) : lessons.length ? (
          <ol className="lk-index">
            {lessons.map((l) => (
              <IndexRow
                key={l.id}
                title={l.title}
                line={l.chapter}
                to={l.readable ? l.href : undefined}
                muted={!l.readable}
                facts={[l.minutes ? `${l.minutes} min` : '', l.practice ? `${l.practice} practice` : ''].filter(Boolean).join(' · ') || (l.readable ? undefined : 'Being written')}
                state={l.done ? 'done' : next && l.id === next.id ? 'current' : l.started ? 'part' : 'none'}
              />
            ))}
          </ol>
        ) : (
          <p className="sj-note">{isDsa ? 'This lesson is learnt by solving its problems.' : 'This lesson is being written: start with its questions.'}</p>
        )}
      </section>

      {!isDsa && (
        <section className="sj-sec" aria-labelledby="sj-pyqs">
          <h2 id="sj-pyqs" className="sj-h2 t-num">
            Past GATE questions{pyqs.data?.total ? ` (${pyqs.data.total})` : ''}
          </h2>
          {pyqs.loading && !pyqs.data ? (
            <ol className="lk-index">
              <IndexRowSkeleton />
            </ol>
          ) : pyqs.data?.questions.length ? (
            <>
              <ol className="lk-index">
                {pyqs.data.questions.slice(0, 8).map((q) => (
                  <IndexRow
                    key={q.id}
                    title={pyqTitle(q.id, q.paper, q.year)}
                    to={`/gate/practice?ids=${encodeURIComponent(q.id)}`}
                    facts={[q.type, q.marks ? `${q.marks} mark${q.marks === 1 ? '' : 's'}` : ''].filter(Boolean).join(' · ')}
                    state={q.status === 'solved' ? 'done' : q.status === 'attempted' ? 'part' : 'none'}
                  />
                ))}
              </ol>
              {pyqs.data.questions.length > 1 && (
                <p className="sj-note">
                  <Link className="sj-link" to={`/gate/practice?ids=${pyqs.data.questions.slice(0, 60).map((q) => encodeURIComponent(q.id)).join(',')}`}>
                    Practise all {Math.min(60, pyqs.data.questions.length)}
                  </Link>
                </p>
              )}
            </>
          ) : (
            <p className="sj-note">No past GATE question is linked to this lesson yet.</p>
          )}
        </section>
      )}

      {/* Keyed by the skill and its saved note: a new skill, or the note arriving, starts the field afresh. */}
      {data.signedIn && <SkillNotes key={`${node.id}:${data.insights ? 'in' : 'out'}`} subject={subject} node={node} initial={data.insights?.notes[node.id] ?? null} />}

      {cluster?.gate?.pyq && !isDsa && (
        <p className="sj-note">
          <Link className="sj-link" to={`/gate/practice?subject=${encodeURIComponent(cluster.gate.pyq)}`}>
            All past GATE questions in {nexus!.subject?.name}
          </Link>
        </p>
      )}

      <Dialog open={testing} onOpenChange={setTesting}>
        <DialogContent className="sj-testout">
          <DialogTitle>Test out of {node.name}</DialogTitle>
          {testing && (
            <TestOut
              subject={subject}
              node={node.id}
              onClose={() => setTesting(false)}
              onPassed={() => {
                data.refetch()
              }}
            />
          )}
        </DialogContent>
      </Dialog>
      <Sheet open={cards} onOpenChange={setCards}>
        <SheetContent side="right">
          <SheetHeader>
            <SheetTitle>Flashcards · {node.name}</SheetTitle>
          </SheetHeader>
          <SheetBody>{cards && <Flashcards cards={flash} canReview={false} />}</SheetBody>
        </SheetContent>
      </Sheet>
    </BookTemplate>
  )
}

function SkillLinks({ title, list, subjRef, empty }: { title: string; list: NexusNode[]; subjRef: { id: string; engine: 'dsa' | null }; empty: string }) {
  return (
    <section className="sj-links" aria-label={title}>
      <h2 className="sj-h3">{title}</h2>
      {list.length ? (
        <ul className="sj-links-list">
          {list.map((n) => (
            <li key={n.id}>
              <Link className="sj-link" to={`${subjectHref(subjRef, n.id)}?card=1`}>
                {n.name}
              </Link>
              <span className="sj-muted"> · {levelOf(n).word}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="sj-note">{empty}</p>
      )}
    </section>
  )
}

/** Your notes on the skill: saved when you leave the field (PUT /api/nexus/notes), optimistic, with Undo after clearing. */
function SkillNotes({ subject, node, initial }: { subject: string; node: NexusNode; initial: Note | null }) {
  const [text, setText] = useState(initial?.note ?? '')
  const saved = useRef(initial?.note ?? '')
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'failed'>('idle')
  const [undo, setUndo] = useState<string | null>(null)

  const save = async (value: string) => {
    if (value === saved.current) return
    const before = saved.current
    saved.current = value
    setState('saving')
    try {
      await api.put(`/api/nexus/notes/${subject}/${node.id}`, { note: value, bookmarked: initial?.bookmarked ?? false })
      setState('saved')
      setUndo(value === '' && before ? before : null)
    } catch {
      saved.current = before
      setState('failed')
    }
  }

  return (
    <section className="sj-sec" aria-labelledby="sj-notes">
      <h2 id="sj-notes" className="sj-h2">
        Your notes
      </h2>
      <Textarea
        className="sj-notes"
        aria-label={`Your notes on ${node.name}`}
        value={text}
        placeholder="Write what you want to remember about this lesson."
        onChange={(e) => setText(e.target.value)}
        onBlur={() => void save(text)}
        rows={4}
      />
      <p className="sj-note" role="status">
        {state === 'saving' ? 'Saving…' : state === 'saved' ? 'Saved.' : state === 'failed' ? "Couldn't save your note. It will try again when you leave the field." : ''}
        {undo !== null && state === 'saved' && (
          <>
            {' '}
            <button
              type="button"
              className="lk-link"
              onClick={() => {
                setText(undo)
                setUndo(null)
                void save(undo)
              }}
            >
              Undo
            </button>
          </>
        )}
      </p>
    </section>
  )
}
