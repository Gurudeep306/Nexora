/*
  Saved under Nexora Ink (docs/redesign/05 §12): one page for every saved
  thing — problems, GATE questions, lessons, posts and messages — read from
  GET /api/saved (src/routes/saved.js, each source on its own). Kind tabs in
  the address (?tab=problems), a search, a sort, and rows with Remind me
  (PUT /api/saved/remind: back in the Inbox at that time) and Remove (at once,
  with Undo; the server call is made when the toast ends). A source that
  could not be read shows one line with Try again; the rest still show.
  Keys while the list has focus: j / k move, Enter opens, e removes.
*/
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Bookmark, BookOpen, Clock, Code2, FileQuestion, MessageCircle, MessageSquareText, X } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { PageHeader } from '@/components/page/PageHeader'
import { Button } from '@/components/sc/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/sc/dropdown-menu'
import { Dropdown } from '@/components/sc/dropdown'
import { Delayed } from '@/components/page/Delayed'
import { Illustrated } from '@/components/page/Illustrated'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/lib/api'
import { toastUndo } from '@/lib/undo'
import { snoozeChoices } from '@/components/shell/inbox/useInbox'
import { SORTS, failedLine, paramOf, sortFrom, tabFrom, toCsv, visibleTabs, type Kind, type SavedItem, type Tab } from './saved'
import './saved-ink.css'

interface Answer {
  items: SavedItem[]
  counts: Partial<Record<Tab, number>>
  next: number | null
  failed: string[]
}

const GLYPH: Record<Kind, typeof Code2> = { problem: Code2, gate: FileQuestion, lesson: BookOpen, post: MessageSquareText, message: MessageCircle }
const KIND_LABEL: Record<Kind, string> = { problem: 'Problem', gate: 'GATE question', lesson: 'Lesson', post: 'Post', message: 'Message' }

/** The server call that unsaves one thing, in the place it was saved. */
function unsave(item: SavedItem, me: string) {
  switch (item.kind) {
    case 'problem':
      return api.delete(`/api/bookmarks/${encodeURIComponent(item.id)}`, { query: { username: me } })
    case 'gate':
      return api.put(`/api/gate/me/bookmarks/${encodeURIComponent(item.id)}`, { on: false })
    case 'lesson': {
      const [subject, lesson] = item.id.split('/')
      return api.put(`/api/gate/me/notes-progress/${encodeURIComponent(subject)}/${encodeURIComponent(lesson)}`, { bookmarked: false })
    }
    case 'post':
      return api.delete(`/api/social/posts/${encodeURIComponent(item.id)}/bookmark`)
    case 'message':
      return api.post(`/api/chat/messages/${encodeURIComponent(item.id)}/save`)
  }
}

const keyOf = (x: SavedItem) => `${x.kind}:${x.id}`
const KIND_PLURAL: Record<Kind, string> = { problem: 'problems', gate: 'GATE questions', lesson: 'lessons', post: 'posts', message: 'messages' }
/** Where each kind is saved from: the empty page's first steps. */
const SAVE_FROM: { kind: Kind; name: string; where: string; to: string }[] = [
  { kind: 'problem', name: 'Problems', where: 'The bookmark on a problem', to: '/problems' },
  { kind: 'gate', name: 'GATE questions', where: 'The bookmark on a past question', to: '/gate/pyqs' },
  { kind: 'lesson', name: 'Lessons', where: 'The bookmark in a lesson', to: '/courses' },
  { kind: 'post', name: 'Posts', where: 'Save on a Community post', to: '/social' },
  { kind: 'message', name: 'Messages', where: 'Save on a chat message', to: '/social?tab=messages' },
]

export default function SavedPageInk() {
  const { user } = useAuth()
  const me = user?.username ?? ''
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const tab = tabFrom(params.get('tab'))
  const sort = sortFrom(params.get('sort'))
  const q = params.get('q') ?? ''
  const [draft, setDraft] = useState(q)
  const [data, setData] = useState<Answer | null>(null)
  const [more, setMore] = useState<SavedItem[]>([])
  const [error, setError] = useState(false)
  const [gone, setGone] = useState<Set<string>>(() => new Set())
  const [cursor, setCursor] = useState(0)
  const listRef = useRef<HTMLUListElement>(null)

  const setParam = useCallback(
    (k: string, v: string | null) => {
      const next = new URLSearchParams(params)
      if (v === null || v === '') next.delete(k)
      else next.set(k, v)
      setParams(next, { replace: true })
    },
    [params, setParams],
  )

  // The search reaches the address 250 ms after typing stops.
  useEffect(() => {
    if (draft === q) return
    const t = setTimeout(() => setParam('q', draft.trim() || null), 250)
    return () => clearTimeout(t)
  }, [draft, q, setParam])

  const query = useMemo(() => ({ kind: tab === 'all' ? '' : tab, q, sort }), [tab, q, sort])
  const load = useCallback(() => {
    let live = true
    api
      .get<Answer>('/api/saved', { query })
      .then((r) => {
        if (!live) return
        setError(false)
        setData(r)
        setMore([])
      })
      .catch(() => live && setError(true))
    return () => {
      live = false
    }
  }, [query])
  useEffect(() => load(), [load])

  const loadMore = async () => {
    if (data?.next == null) return
    const r = await api.get<Answer>('/api/saved', { query: { ...query, cursor: data.next } })
    setMore((m) => [...m, ...r.items])
    setData((d) => d && { ...d, next: r.next })
  }

  const items = useMemo(() => [...(data?.items ?? []), ...more].filter((x) => !gone.has(keyOf(x))), [data, more, gone])
  const total = data?.counts.all ?? 0

  const remove = (x: SavedItem) => {
    const k = keyOf(x)
    setGone((g) => new Set(g).add(k))
    toastUndo(
      `Removed “${x.title.length > 40 ? `${x.title.slice(0, 39)}…` : x.title}”`,
      () =>
        setGone((g) => {
          const next = new Set(g)
          next.delete(k)
          return next
        }),
      {
        commit: () =>
          Promise.resolve(unsave(x, me)).catch(() => {
            setGone((g) => {
              const next = new Set(g)
              next.delete(k)
              return next
            })
            toast.error("Couldn't remove it. It's still saved.")
          }),
      },
    )
  }

  const remind = async (x: SavedItem, at: number, label: string) => {
    try {
      await api.put('/api/saved/remind', { kind: x.kind, id: x.id, at })
      toast.success(`Reminder set: ${label.charAt(0).toLowerCase()}${label.slice(1)}`)
    } catch {
      toast.error("Couldn't set the reminder")
    }
  }

  const exportCsv = async () => {
    const all: SavedItem[] = []
    let next: number | null = 0
    while (next !== null) {
      const r: Answer = await api.get<Answer>('/api/saved', { query: { ...query, cursor: next } })
      all.push(...r.items)
      next = r.next
    }
    const url = URL.createObjectURL(new Blob([toCsv(all)], { type: 'text/csv' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'nexoraguru-saved.csv'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const at = Math.min(cursor, Math.max(0, items.length - 1))
  const focusRow = (i: number) => {
    setCursor(i)
    requestAnimationFrame(() => listRef.current?.querySelectorAll<HTMLAnchorElement>('.svi-link')[i]?.focus())
  }
  const onKey = (e: KeyboardEvent<HTMLUListElement>) => {
    if (e.metaKey || e.ctrlKey || e.altKey || !items.length) return
    if (e.key === 'j' || e.key === 'ArrowDown') focusRow(Math.min(items.length - 1, at + 1))
    else if (e.key === 'k' || e.key === 'ArrowUp') focusRow(Math.max(0, at - 1))
    else if (e.key === 'e') {
      remove(items[at])
      focusRow(Math.min(at, items.length - 2))
    } else if (e.key === 'Enter') navigate(items[at].link)
    else return
    e.preventDefault()
  }

  const tabs = visibleTabs(data?.counts ?? {}, tab)

  return (
    <div className="svi">
      <PageHeader
        title="Saved"
        fact={data ? `${total} ${total === 1 ? 'item' : 'items'}` : undefined}
        menu={
          <DropdownMenuItem onClick={() => void exportCsv()} disabled={!total}>
            Export as CSV
          </DropdownMenuItem>
        }
      />
      <div className="svi-tools">
        {/* A lone "All 0" tab says nothing: the kinds show once there is more than one. */}
        {tabs.length > 1 && (
        <nav className="ph-tabs svi-tabs" aria-label="Kinds">
          {tabs.map((t) => {
            const n = data?.counts[t.id] ?? 0
            return (
              <Link
                key={t.id}
                to={`/saved${t.id === 'all' ? '' : `?tab=${paramOf(t.id)}`}`}
                replace
                className="ph-tab"
                aria-current={tab === t.id ? 'page' : undefined}
              >
                {t.label}{' '}
                <span className="svi-n tnum">{n}</span>
              </Link>
            )
          })}
        </nav>
        )}
        {/* Nothing to search or sort until something is saved (a query in the address keeps them). */}
        {(total > 0 || draft) && (
          <div className="svi-filters">
            <input className="svi-search" type="search" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Search saved" aria-label="Search saved" />
          <Dropdown aria-label="Sort" size="sm" value={sort} onChange={(e) => setParam('sort', e.target.value === 'recent' ? null : e.target.value)}>
            {SORTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
            </Dropdown>
          </div>
        )}
      </div>

      {data?.failed.map((k) => (
        <p key={k} className="svi-error" role="alert">
          {failedLine(k)}.{' '}
          <Button variant="ghost" size="sm" onClick={() => load()}>
            Try again
          </Button>
        </p>
      ))}

      {error ? (
        <p className="svi-error" role="alert">
          Couldn't load.{' '}
          <Button variant="ghost" size="sm" onClick={() => load()}>
            Try again
          </Button>
        </p>
      ) : (
        <Delayed
          loading={!data}
          fallback={
            <ul className="svi-list" aria-hidden="true">
              {Array.from({ length: 6 }, (_, i) => (
                <li key={i} className="svi-row svi-skel">
                  <span />
                </li>
              ))}
            </ul>
          }
        >
          {items.length === 0 ? (
            q ? (
              <div className="svi-empty">
                <Icon icon={Bookmark} size={16} />
                <p>{`Nothing saved matches ‘${q}’.`}</p>
              </div>
            ) : (
              <Illustrated
                scene="saved"
                title={tab === 'all' ? 'Nothing saved yet' : `No ${KIND_PLURAL[tab as Kind] ?? 'items'} saved yet`}
                text="Press the bookmark on anything you want to come back to. It all lands here, in one list you can search, sort and set reminders on."
              >
                <ul className="svi-kinds" aria-label="What you can save">
                  {SAVE_FROM.map((k) => (
                    <li key={k.kind}>
                      <Link to={k.to} className="svi-kind">
                        <Icon icon={GLYPH[k.kind]} size={20} />
                        <span className="svi-kind-name">{k.name}</span>
                        <span className="svi-kind-where">{k.where}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </Illustrated>
            )
          ) : (
            <>
              <ul ref={listRef} className="svi-list" onKeyDown={onKey} aria-label="Saved">
                {items.map((x, i) => (
                  <li key={keyOf(x)} className="svi-row">
                    <Link to={x.link} className="svi-link" tabIndex={i === at ? 0 : -1} onFocus={() => setCursor(i)}>
                      <span className="svi-glyph" aria-hidden="true">
                        <Icon icon={GLYPH[x.kind]} size={16} />
                      </span>
                      <span className="svi-text">
                        <span className="svi-title">{x.title}</span>
                        <span className="svi-fact">
                          {tab === 'all' ? `${KIND_LABEL[x.kind]} · ` : ''}
                          {x.fact}
                        </span>
                      </span>
                    </Link>
                    <span className="svi-acts">
                      <DropdownMenu>
                        <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`Remind me about ${x.title}`} title="Remind me" />}>
                          <Icon icon={Clock} size={16} />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {snoozeChoices().map((c) => (
                            <DropdownMenuItem key={c.id} onClick={() => void remind(x, c.at, c.label)}>
                              {c.label}
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                      <Button variant="ghost" size="icon-sm" aria-label={`Remove ${x.title}`} aria-keyshortcuts="E" title="Remove (E)" onClick={() => remove(x)}>
                        <Icon icon={X} size={16} />
                      </Button>
                    </span>
                  </li>
                ))}
              </ul>
              {data?.next != null && (
                <Button variant="secondary" className="svi-more" onClick={() => void loadMore()}>
                  Show more
                </Button>
              )}
            </>
          )}
        </Delayed>
      )}
    </div>
  )
}
