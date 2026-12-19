/*
  The chat's details as a side panel under Nexora Ink (docs/redesign/05 §8.2):
  who it is with, what was shared (Media, Files, Links, Code, Problems; read
  from GET /api/chat/conversations/:id/shared), the pinned messages, then
  mute, members, the invite link and block or leave (InfoBody, shared with
  the old dialog). A column beside the chat on wide screens, a sheet over it
  below 1280 px, the whole screen on a phone (chat-ink.css).
*/
import { useEffect, useRef, useState } from 'react'
import { Code2, FileText, Link2, Pin, X } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { Button } from '@/components/sc/button'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { InfoBody } from './dialogs'
import { SHARED_TABS, type SharedKind } from './chatList'
import { SHARE_LABEL, clock, dayLabel, fileSize, type Attachment, type Conversation, type People, type ShareCard } from './types'

interface SharedItem {
  messageId: number
  username: string
  createdAt: string
  attachment?: Attachment
  url?: string
  language?: string | null
  lines?: number
  preview?: string
  share?: ShareCard
}

const hostOf = (url: string) => {
  try {
    return new URL(url).host.replace(/^www\./, '')
  } catch {
    return url
  }
}
const when = (iso: string) => `${dayLabel(iso)}, ${clock(iso)}`

export function DetailsPanel({
  conv,
  me,
  people,
  onClose,
  onChanged,
  onLeft,
  onJump,
  onPins,
}: {
  conv: Conversation
  me: string
  people: People
  onClose: () => void
  onChanged: () => void
  onLeft: () => void
  /** Open the chat at this message. */
  onJump: (messageId: number) => void
  onPins: () => void
}) {
  const [kind, setKind] = useState<SharedKind>('media')
  const shared = useApi(() => api.get<{ items: SharedItem[]; next: string | null }>(`/api/chat/conversations/${conv.id}/shared`, { query: { kind } }), [conv.id, kind])
  const items = shared.data?.items ?? []
  const panel = useRef<HTMLElement>(null)

  // The panel takes focus when it opens, and Esc closes it (05 §8.6).
  useEffect(() => {
    panel.current?.focus()
  }, [])

  return (
    <aside
      ref={panel}
      className="chat-details"
      aria-label={conv.kind === 'group' ? 'Group details' : 'Chat details'}
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && !e.defaultPrevented) {
          e.stopPropagation()
          onClose()
        }
      }}
    >
      <header className="chat-details-head">
        <h2 className="chat-details-title">{conv.kind === 'group' ? 'Group details' : 'Details'}</h2>
        <Button variant="ghost" size="icon-sm" aria-label="Close details" onClick={onClose}>
          <Icon icon={X} size={16} />
        </Button>
      </header>
      <div className="chat-details-body">
        <InfoBody conv={conv} onClose={onClose} me={me} people={people} onChanged={onChanged} onLeft={onLeft}>
          <section className="chat-shared" aria-label="Shared in this chat">
            <h3 className="chat-details-sub">Shared</h3>
            <div className="chat-shared-tabs" role="tablist" aria-label="Shared">
              {SHARED_TABS.map((t) => (
                <button key={t.id} type="button" role="tab" id={`shared-tab-${t.id}`} aria-selected={kind === t.id} aria-controls="shared-panel" className="chat-shared-tab" onClick={() => setKind(t.id)}>
                  {t.label}
                </button>
              ))}
            </div>
            <div id="shared-panel" role="tabpanel" aria-labelledby={`shared-tab-${kind}`} className="chat-shared-panel">
              {shared.loading && !shared.data ? (
                <p className="chat-details-line">Loading…</p>
              ) : shared.error ? (
                <p className="chat-details-line">
                  Couldn&rsquo;t load this.{' '}
                  <button type="button" className="chat-link-btn" onClick={() => shared.refetch()}>
                    Try again
                  </button>
                </p>
              ) : !items.length ? (
                <p className="chat-details-line">Nothing shared here yet.</p>
              ) : kind === 'media' ? (
                <ul className="chat-shared-grid">
                  {items.map((it) =>
                    it.attachment ? (
                      <li key={`${it.messageId}-${it.attachment.url}`}>
                        <button type="button" className="chat-shared-thumb" onClick={() => onJump(it.messageId)} aria-label={`Picture from ${when(it.createdAt)}: show in the chat`}>
                          <img src={it.attachment.url} alt="" loading="lazy" decoding="async" />
                        </button>
                      </li>
                    ) : null,
                  )}
                </ul>
              ) : (
                <ul className="chat-shared-rows">
                  {items.map((it, i) => (
                    <li key={`${it.messageId}-${i}`}>
                      <SharedRow it={it} kind={kind} onJump={onJump} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
          <button type="button" className="chat-details-row" onClick={onPins}>
            <Icon icon={Pin} size={16} />
            Pinned messages
          </button>
        </InfoBody>
      </div>
    </aside>
  )
}

function SharedRow({ it, kind, onJump }: { it: SharedItem; kind: SharedKind; onJump: (id: number) => void }) {
  if (kind === 'files' && it.attachment) {
    return (
      <span className="chat-shared-row">
        <Icon icon={FileText} size={16} />
        <span className="chat-shared-text">
          <a href={it.attachment.url} download={it.attachment.name} className="chat-shared-name">
            {it.attachment.name}
          </a>
          <span className="chat-shared-meta">
            {fileSize(it.attachment.size)} · {when(it.createdAt)}
          </span>
        </span>
      </span>
    )
  }
  if (kind === 'links' && it.url) {
    return (
      <span className="chat-shared-row">
        <Icon icon={Link2} size={16} />
        <span className="chat-shared-text">
          <a href={it.url} target="_blank" rel="noopener noreferrer" className="chat-shared-name">
            {hostOf(it.url)}
          </a>
          <span className="chat-shared-meta">{it.url}</span>
        </span>
      </span>
    )
  }
  const title =
    kind === 'code'
      ? it.share
        ? `${it.share.title} · ${it.share.language ?? 'Code'}`
        : `${it.language || 'Code'} · ${it.lines ?? 0} ${it.lines === 1 ? 'line' : 'lines'}`
      : it.share
        ? it.share.title
        : 'Shared item'
  const meta = kind === 'problems' && it.share ? `${SHARE_LABEL[it.share.type]} · ${when(it.createdAt)}` : when(it.createdAt)
  return (
    <button type="button" className="chat-shared-row is-button" onClick={() => onJump(it.messageId)}>
      <Icon icon={Code2} size={16} />
      <span className="chat-shared-text">
        <span className="chat-shared-name">{title}</span>
        {kind === 'code' && it.preview ? <code className="chat-shared-code">{it.preview.split('\n')[0]}</code> : null}
        <span className="chat-shared-meta">{meta}</span>
      </span>
    </button>
  )
}
