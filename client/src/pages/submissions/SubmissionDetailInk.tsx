/*
  One judged run under Nexora Ink (docs/redesign/04-practice-gate.md §2.4):
  the facts row, the problem, "Open in editor", then Code · Tests · Compare
  with previous · Notes, and the attempts on this problem as a timeline.
  Drawn inside the list's side sheet on wide screens and as its own page on
  phones (SubmissionsInk decides). Another member's code shows only once you
  have solved the problem; the server enforces it.
*/
import { PageLoading } from '@/components/page/Loading'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/sc/button'
import { CodeBlock, type CodeLang } from '@/components/sc/code-block'
import { ConfirmDialog } from '@/components/sc/confirm-dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/sc/tabs'
import { Textarea } from '@/components/sc/textarea'
import { StatusGlyph } from '@/components/ink/StatusGlyph'
import { loadStoredCode, storeCode } from '@/components/solve/types'
import { api } from '@/lib/api'
import { useSubmission, type SubmissionFull } from './submissionApi'
import { diffLines, splitLines } from '@/lib/lineDiff'
import { langLabel, memoryText, relativeTime, timeText, verdictLine, verdictStatus, VERDICT_WORD } from './submissionsLogic'

const CODE_LANG: Record<string, CodeLang> = { cpp: 'cpp', c: 'c', java: 'java', python: 'python', python3: 'python', py: 'python', javascript: 'js', js: 'js', go: 'go', rust: 'rust' }

export function SubmissionDetailInk({ id, now }: { id: number; now: Date }) {
  const { data: s, loading, error, refetch } = useSubmission(id)
  const navigate = useNavigate()
  const [tab, setTab] = useState('code')
  const [replace, setReplace] = useState(false)
  const [copied, setCopied] = useState(false)
  const root = useRef<HTMLDivElement>(null)

  const openInEditor = () => {
    if (!s?.code) return
    const draft = loadStoredCode(s.problemId, s.language)
    if (draft && draft.trim() && draft !== s.code) setReplace(true)
    else load()
  }
  const load = () => {
    if (!s?.code) return
    storeCode(s.problemId, s.language, s.code)
    try {
      localStorage.setItem('nexora:lang', s.language)
    } catch {
      /* storage off: Solve opens in its own language */
    }
    navigate(`/solve/${s.problemId}`)
  }
  const copy = () => {
    if (!s?.code) return
    void navigator.clipboard?.writeText(s.code).then(() => setCopied(true))
  }
  useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => setCopied(false), 1500)
    return () => clearTimeout(t)
  }, [copied])

  // e opens in the editor, c copies the code (not while typing a note).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null
      if (e.metaKey || e.ctrlKey || e.altKey || el?.closest('textarea, input, [contenteditable="true"]')) return
      if (!root.current?.isConnected) return
      if (e.key === 'e') openInEditor()
      else if (e.key === 'c') copy()
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  })

  if (loading && !s) return <PageLoading label="Loading the submission" />
  if (error || !s)
    return (
      <div className="isb-detail-err">
        <p>{error ? `${String(error).replace(/\.$/, '')}.` : "Couldn't load the submission."}</p>
        <Button variant="secondary" size="sm" onClick={refetch}>
          Try again
        </Button>
      </div>
    )

  const facts = [VERDICT_WORD[s.verdict] ?? s.verdict, langLabel(s.language), timeText(s.timeMs), s.memoryKb ? memoryText(s.memoryKb) : null, new Date(s.at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })].filter(Boolean)

  return (
    <div className="isb-detail" ref={root}>
      {copied && (
        <p className="sr-only" role="status">
          Code copied
        </p>
      )}
      <p className="isb-facts t-num">
        <StatusGlyph status={verdictStatus(s.verdict)} />
        <span>{facts.join(' · ')}</span>
      </p>
      {s.verdict !== 'AC' && <p className="isb-verdict-line">{verdictLine(s)}</p>}
      {s.fastestOf && <p className="isb-quiet">Fastest of your {s.fastestOf} accepted runs.</p>}
      {!s.mine && <p className="isb-quiet">By {s.author}.</p>}
      <div className="isb-detail-head">
        <Link to={`/solve/${s.problemId}`} className="isb-problem">
          {s.title}
        </Link>
        {s.code && (
          <Button variant="default" size="sm" onClick={openInEditor}>
            Open in editor
          </Button>
        )}
      </div>

      {s.codeHidden ? (
        <div className="isb-hidden">
          <p>Solve this problem to see other members' code.</p>
          <Button variant="secondary" size="sm" render={<Link to={`/solve/${s.problemId}`} />}>
            Open the problem
          </Button>
        </div>
      ) : (
        <Tabs value={tab} onValueChange={(v) => setTab(String(v))} className="isb-tabs">
          <TabsList>
            <TabsTrigger value="code">Code</TabsTrigger>
            <TabsTrigger value="tests">Tests</TabsTrigger>
            {s.mine && s.previousId && <TabsTrigger value="compare">Compare</TabsTrigger>}
            {s.mine && <TabsTrigger value="notes">Notes</TabsTrigger>}
          </TabsList>
          <TabsContent value="code">
            <div translate="no">
              <CodeBlock
                code={s.code ?? ''}
                lang={CODE_LANG[s.language?.toLowerCase()] ?? 'text'}
              />
            </div>
          </TabsContent>
          <TabsContent value="tests">
            <TestsList tests={s.tests} />
          </TabsContent>
          {s.mine && s.previousId && (
            <TabsContent value="compare">
              <Compare current={s.code ?? ''} previousId={s.previousId} lang={CODE_LANG[s.language?.toLowerCase()] ?? 'text'} />
            </TabsContent>
          )}
          {s.mine && (
            <TabsContent value="notes">
              <NoteField id={s.id} initial={s.note ?? ''} />
            </TabsContent>
          )}
        </Tabs>
      )}

      {s.mine && s.attempts && s.attempts.length > 1 && (
        <section className="isb-attempts" aria-labelledby={`isb-att-${s.id}`}>
          <h2 id={`isb-att-${s.id}`} className="isb-h">
            Attempts on this problem
          </h2>
          <ol className="isb-timeline">
            {s.attempts.map((a, i) => (
              <li key={a.id} data-current={a.id === s.id || undefined}>
                <StatusGlyph status={verdictStatus(a.verdict)} />
                {a.id === s.id ? (
                  <span aria-current="true">
                    {i + 1}. {VERDICT_WORD[a.verdict] ?? a.verdict} · {langLabel(a.language)} · this one
                  </span>
                ) : (
                  <Link to={`/submissions/${a.id}`}>
                    {i + 1}. {VERDICT_WORD[a.verdict] ?? a.verdict} · {langLabel(a.language)}
                  </Link>
                )}
                <span className="isb-quiet t-num">{relativeTime(a.at, now)}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <ConfirmDialog
        open={replace}
        onOpenChange={setReplace}
        title="Replace your draft?"
        description={`Solve already has your ${langLabel(s.language)} draft for this problem. Opening this submission puts its code in its place.`}
        actionLabel="Replace and open"
        onConfirm={load}
      />
    </div>
  )
}

function TestsList({ tests }: { tests: SubmissionFull['tests'] }) {
  if (!tests.length) return <p className="isb-quiet">No test results were kept for this run.</p>
  return (
    <ol className="isb-tests">
      {tests.map((t) => (
        <li key={t.n}>
          <details open={!t.passed && !t.hidden && tests.findIndex((x) => !x.passed) === t.n - 1}>
            <summary>
              <StatusGlyph status={t.passed ? 'solved' : 'tried'} />
              <span>
                Test {t.n}
                {t.hidden ? ' (hidden)' : ''} · {t.passed ? 'Passed' : 'Failed'}
              </span>
              <span className="isb-quiet t-num">{timeText(t.timeMs)}</span>
            </summary>
            {t.hidden ? (
              <p className="isb-quiet">Hidden tests show only whether they passed.</p>
            ) : (
              <dl className="isb-io">
                <dt>Input</dt>
                <dd>
                  <pre>{t.input || '(empty)'}</pre>
                </dd>
                <dt>Expected</dt>
                <dd>
                  <pre>{t.expected || '(empty)'}</pre>
                </dd>
                <dt>Yours</dt>
                <dd>
                  <pre>{t.actual || '(nothing printed)'}</pre>
                </dd>
                {t.stderr && (
                  <>
                    <dt>Error</dt>
                    <dd>
                      <pre>{t.stderr}</pre>
                    </dd>
                  </>
                )}
              </dl>
            )}
          </details>
        </li>
      ))}
    </ol>
  )
}

function Compare({ current, previousId, lang }: { current: string; previousId: number; lang: CodeLang }) {
  const { data: prev, loading } = useSubmission(previousId)
  const diff = useMemo(() => {
    if (!prev?.code) return null
    const ops = diffLines(splitLines(prev.code), splitLines(current))
    if (!ops.some((o) => o.kind !== 'same')) return ''
    return ops.map((o) => `${o.kind === 'del' ? '-' : o.kind === 'add' ? '+' : ' '}${o.text}`).join('\n')
  }, [prev, current])
  if (loading && !prev) return <p className="isb-quiet">Loading the previous attempt…</p>
  if (diff == null) return <p className="isb-quiet">The previous attempt's code isn't available.</p>
  if (diff === '') return <p className="isb-quiet">The code is the same as the previous attempt.</p>
  return (
    <div translate="no">
      <p className="isb-quiet">
        Changes since attempt {prev?.id ? `#${prev.id}` : 'before'} ({VERDICT_WORD[prev?.verdict ?? ''] ?? prev?.verdict}): − removed, + added.
      </p>
      <CodeBlock code={diff} lang={lang} diff lineNumbers={false} />
    </div>
  )
}

/** The private note, saved a moment after typing stops. */
function NoteField({ id, initial }: { id: number; initial: string }) {
  const [text, setText] = useState(initial)
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const saved = useRef(initial)
  useEffect(() => {
    if (text === saved.current) return
    const t = setTimeout(() => {
      setState('saving')
      api
        .put(`/api/submissions/${id}/note`, { note: text })
        .then(() => {
          saved.current = text
          setState('saved')
        })
        .catch(() => setState('error'))
    }, 700)
    return () => clearTimeout(t)
  }, [text, id])
  return (
    <div className="isb-note">
      <label htmlFor={`isb-note-${id}`} className="isb-h">
        Your note (only you see it)
      </label>
      <Textarea id={`isb-note-${id}`} value={text} maxLength={4000} rows={6} onChange={(e) => setText(e.target.value)} placeholder="What went wrong, what fixed it…" />
      <p className="isb-quiet" role="status">
        {state === 'saving' ? 'Saving…' : state === 'saved' ? 'Saved' : state === 'error' ? "Couldn't save. It will try again when you type." : ''}
      </p>
    </div>
  )
}
