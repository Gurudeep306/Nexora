/*
  The quick chat under Nexora Ink (docs/redesign/05 §9). The same chat list,
  thread and composer as Messages (one implementation, two containers):
    ≥1280 px: docked 400 px on the right and the page reflows beside it
      (role complementary). When the AI panel is docked there, it floats.
    900–1279 px: a floating 400×640 card at the bottom right (a non-modal
      dialog).
  "Send this page" is a removable chip in the composer (quickPage.ts) that
  goes with the next message; device and one-time pages are never offered.
  ⌘⇧M toggles, Esc closes, and focus goes to the composer on open and back
  to the trigger on close. Open/closed and the last chat are remembered
  (quick.ts).
*/
import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Maximize2, X } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { Button } from '@/components/sc/button'
import { useAuth } from '@/context/AuthContext'
import { useSocket } from '@/lib/socket'
import { MessagesTab, type ChatNav } from '../MessagesTab'
import { messagesHref, onMessagesScreen, quickChat, quickChatFits, useQuickChat } from './quick'
import { PRIVATE_PAGE, QuickPageContext, type QuickPage } from './quickPage'
import './quick-ink.css'

/** The page's own title, or its main heading when it has none. */
function readTitle(): string {
  const t = document.title.replace(/\s*[·|–—-]\s*NexoraGuru\s*$/, '').trim()
  const h = document.querySelector('#main-content h1')?.textContent?.trim() ?? ''
  return (t && t !== 'NexoraGuru' ? t : h).slice(0, 120)
}

export function QuickChatInk() {
  const { user } = useAuth()
  const socket = useSocket()
  const navigate = useNavigate()
  const location = useLocation()
  const q = useQuickChat()
  const [fits, setFits] = useState(quickChatFits)
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 1280px)').matches)
  const [title, setTitle] = useState('')
  const [dismissed, setDismissed] = useState<string | null>(null)
  const panel = useRef<HTMLElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const path = location.pathname + location.search

  useEffect(() => {
    const a = window.matchMedia('(min-width: 900px)')
    const b = window.matchMedia('(min-width: 1280px)')
    const on = () => {
      setFits(a.matches)
      setWide(b.matches)
    }
    a.addEventListener('change', on)
    b.addEventListener('change', on)
    return () => {
      a.removeEventListener('change', on)
      b.removeEventListener('change', on)
    }
  }, [])

  // Pages set their titles after they render: follow <title> and look again shortly.
  useEffect(() => {
    const read = () => setTitle(readTitle())
    read()
    const t = window.setTimeout(read, 900)
    const el = document.querySelector('title')
    const mo = el ? new MutationObserver(read) : null
    if (el) mo?.observe(el, { childList: true, characterData: true, subtree: true })
    return () => {
      window.clearTimeout(t)
      mo?.disconnect()
    }
  }, [path])

  const away = onMessagesScreen(location) || location.pathname.startsWith('/live') || PRIVATE_PAGE.test(location.pathname)
  const shown = !!user && q.open && fits && !away
  const mode = wide ? 'dock' : 'float'

  // The page reflows beside the docked panel (quick-ink.css reads this).
  useEffect(() => {
    if (!shown) return
    const root = document.documentElement
    root.dataset.quickChat = mode
    return () => {
      delete root.dataset.quickChat
    }
  }, [shown, mode])

  // Focus: into the panel on open, back to whatever opened it on close.
  useEffect(() => {
    if (!shown) return
    opener.current = document.activeElement as HTMLElement | null
    const t = window.setTimeout(() => {
      const box = panel.current
      const target = box?.querySelector<HTMLElement>('textarea, input[type="search"], input') ?? box
      target?.focus({ preventScroll: true })
    }, 60)
    return () => {
      window.clearTimeout(t)
      const back = opener.current
      if (back && document.contains(back)) back.focus({ preventScroll: true })
    }
  }, [shown])

  // Opening a chat puts the cursor in its composer.
  useEffect(() => {
    if (!shown || !q.c) return
    const t = window.setTimeout(() => panel.current?.querySelector<HTMLElement>('textarea')?.focus({ preventScroll: true }), 300)
    return () => window.clearTimeout(t)
  }, [shown, q.c])

  // Esc closes unless a dialog or menu owns it (⌘⇧M is in App.tsx, so it works before the first open).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && shown && !document.querySelector('[role="dialog"]:not(.qci), [role="menu"], [role="listbox"]')) {
        quickChat.close()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [shown])

  const nav = useMemo<ChatNav>(
    () => ({
      get: (k) => (k === 'c' ? (q.c ? String(q.c) : null) : k === 'peer' ? q.peer : k === 'join' ? q.join : null),
      set: (patch) => {
        const next: Partial<typeof q> = {}
        if ('c' in patch) next.c = Number(patch.c) || null
        if ('peer' in patch) next.peer = patch.peer ?? null
        if ('join' in patch) next.join = patch.join ?? null
        quickChat.set(next)
      },
    }),
    [q],
  )

  const page = useMemo<QuickPage | null>(
    () => (title && location.pathname !== '/' && dismissed !== path ? { title, path, dismiss: () => setDismissed(path) } : null),
    [title, path, dismissed, location.pathname],
  )

  if (!shown || !user) return null
  return (
    <section
      ref={panel}
      className="qci"
      data-mode={mode}
      tabIndex={-1}
      {...(mode === 'dock' ? { role: 'complementary' } : { role: 'dialog', 'aria-modal': false })}
      aria-label="Quick chat"
    >
      <header className="qci-head">
        <h2 className="qci-title">Messages</h2>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Open in Messages"
          title="Open in Messages"
          onClick={() => {
            const c = q.c
            quickChat.close()
            navigate(messagesHref(c))
          }}
        >
          <Icon icon={Maximize2} size={16} />
        </Button>
        <Button variant="ghost" size="icon-sm" aria-label="Close quick chat" title="Close (Esc)" onClick={() => quickChat.close()}>
          <Icon icon={X} size={16} />
        </Button>
      </header>
      <div className="qci-body">
        <QuickPageContext.Provider value={page}>
          <MessagesTab me={user.username} socket={socket} compact ink nav={nav} />
        </QuickPageContext.Provider>
      </div>
    </section>
  )
}
