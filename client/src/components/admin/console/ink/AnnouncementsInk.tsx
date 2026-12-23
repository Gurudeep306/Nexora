/*
  Admin → Announcements under Nexora Ink (docs/redesign/06 §F8).

    New announcement  the page's one primary: a side sheet with Kind (choice
                      cards: Banner, the bar above every page; Notification,
                      to everyone), Message (≤ 200), Title, Link, Tone (Info /
                      Success / Warning: state meanings only), Ends (Never, 1
                      day, 1 week, custom days), Pin (owner, banners) and a
                      live preview of the real bar. "Send notification" asks
                      "Send to 4,210 members? This can't be unsent." first.
    List              each one: kind, message, tone dot, "Live · ends in 3 d" /
                      "Ended" / "Turned off" / "Sent", author, and ⋯ (End now
                      or Turn back on, Pin, Delete…).

  API: /api/admin/announcements (unchanged, plus `members` on the list). The
  server keeps only on/off and pin for a posted one, so there is no Edit:
  end it and post a new one. Words in ./announcements.ts (tested).
*/
import { PageLoading } from '@/components/page/Loading'
import { useState } from 'react'
import { Bell, Ellipsis, Flag, Plus } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { Button } from '@/components/sc/button'
import { ConfirmDialog } from '@/components/sc/confirm-dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/sc/dropdown-menu'
import { Segmented } from '@/components/sc/segmented'
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/sc/sheet'
import { SwitchField } from '@/components/sc/switch'
import { TextField } from '@/components/sc/text-field'
import { BannerBar } from '@/components/site/SiteBanners'
import { useApi } from '@/hooks/useApi'
import { api, ApiError } from '@/lib/api'
import type { AdminMe } from '../../types'
import { BLANK, ENDS, MESSAGE_MAX, TONES, problems, sendQuestion, stateOf, toRequest, type Draft, type Posted } from './announcements'
import './announcements-ink.css'

const errText = (e: unknown) => (e instanceof ApiError ? e.message : 'Something went wrong. Try again.')
const day = (t: number) => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
const TONE_WORD = { info: 'Info', success: 'Success', warning: 'Warning' } as const

export function AnnouncementsInk({ me }: { me: AdminMe }) {
  const { data, error, refetch } = useApi(() => api.get<{ announcements: Posted[]; members: number | null }>('/api/admin/announcements'), [])
  const [now] = useState(() => Date.now())
  const [composing, setComposing] = useState(false)
  const [removing, setRemoving] = useState<Posted | null>(null)
  const [rowError, setRowError] = useState<{ id: number; text: string } | null>(null)
  const [said, setSaid] = useState('')

  const patch = async (a: Posted, body: { active?: boolean; pinned?: boolean }, done: string) => {
    setRowError(null)
    try {
      await api.patch(`/api/admin/announcements/${a.id}`, body)
      setSaid(done)
      void refetch()
    } catch (e) {
      setRowError({ id: a.id, text: errText(e) })
    }
  }

  const list = data?.announcements ?? []
  return (
    <div className="ani2">
      <span className="sr-only" aria-live="polite">
        {said}
      </span>
      <div className="ani2-head">
        <p className="ani2-sub">A banner shows above every page until it ends. A notification reaches every member once.</p>
        <Button onClick={() => setComposing(true)}>
          <Icon icon={Plus} size={16} /> New announcement
        </Button>
      </div>
      {error && !data ? (
        <div className="ani2-failed" role="alert">
          <p>Announcements couldn't load.</p>
          <Button variant="outline" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      ) : !data ? (
        <PageLoading label="Loading announcements" />
      ) : list.length === 0 ? (
        <div className="ani2-empty aci-card">
          <Icon icon={Bell} size={20} />
          <p>Nothing posted yet.</p>
        </div>
      ) : (
        <ul className="ani2-list aci-card aci-listcard">
          {list.map((a) => {
            const st = stateOf(a, now)
            const canTouch = !a.pinned || me.isOwner
            return (
              <li key={a.id} className="ani2-row" data-live={st.live || undefined}>
                <span className="ani2-kind">
                  <Icon icon={a.kind === 'banner' ? Flag : Bell} size={16} />
                  <span>{a.kind === 'banner' ? 'Banner' : 'Notification'}</span>
                </span>
                <div className="ani2-main">
                  <p className="ani2-msg">
                    {a.title && <strong>{a.title} </strong>}
                    {a.body}
                  </p>
                  <p className="ani2-meta">
                    <span className="ani2-status" data-tone={a.tone}>
                      <span className="ani2-dot" aria-hidden="true" />
                      {TONE_WORD[a.tone]}
                    </span>
                    {' · '}
                    {st.text}
                    {a.pinned ? ' · Pinned' : ''}
                    {' · '}@{a.created_by}, {day(a.created_at)}
                    {a.link ? ` · links to ${a.link}` : ''}
                  </p>
                  {rowError?.id === a.id && (
                    <p className="ani2-error" role="alert">
                      {rowError.text}
                    </p>
                  )}
                </div>
                {a.kind === 'banner' && canTouch ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`More for announcement ${a.id}`} />}>
                      <Icon icon={Ellipsis} size={16} />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {a.active ? (
                        <DropdownMenuItem onClick={() => void patch(a, { active: false }, 'Ended. It no longer shows.')}>End now</DropdownMenuItem>
                      ) : (
                        <DropdownMenuItem onClick={() => void patch(a, { active: true }, 'Turned back on.')}>Turn back on</DropdownMenuItem>
                      )}
                      {me.isOwner && (
                        <DropdownMenuItem onClick={() => void patch(a, { pinned: !a.pinned }, a.pinned ? 'Unpinned. Members can dismiss it.' : 'Pinned. Members can’t dismiss it.')}>
                          {a.pinned ? 'Unpin' : 'Pin'}
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem variant="destructive" onClick={() => setRemoving(a)}>
                        Delete…
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : a.kind === 'broadcast' && canTouch ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`More for announcement ${a.id}`} />}>
                      <Icon icon={Ellipsis} size={16} />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem variant="destructive" onClick={() => setRemoving(a)}>
                        Delete from this list…
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <span />
                )}
              </li>
            )
          })}
        </ul>
      )}

      <Compose
        open={composing}
        onOpenChange={setComposing}
        isOwner={me.isOwner}
        members={data?.members ?? null}
        onPosted={(text) => {
          setSaid(text)
          void refetch()
        }}
      />
      <ConfirmDialog
        open={!!removing}
        onOpenChange={(o) => !o && setRemoving(null)}
        title={removing?.kind === 'broadcast' ? 'Delete this notification from the list?' : 'Delete this banner?'}
        description={removing?.kind === 'broadcast' ? 'Members who already got it keep it. It only leaves this list.' : 'It stops showing at once and leaves this list. To keep a record, choose End now instead.'}
        actionLabel="Delete"
        onConfirm={async () => {
          if (!removing) return
          try {
            await api.delete(`/api/admin/announcements/${removing.id}`)
            setSaid('Deleted.')
            void refetch()
          } catch (e) {
            setRowError({ id: removing.id, text: errText(e) })
          }
          setRemoving(null)
        }}
      />
    </div>
  )
}

function Compose({ open, onOpenChange, isOwner, members, onPosted }: { open: boolean; onOpenChange: (o: boolean) => void; isOwner: boolean; members: number | null; onPosted: (text: string) => void }) {
  const [d, setD] = useState<Draft>(BLANK)
  const [tried, setTried] = useState(false)
  const [asking, setAsking] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const p = problems(d)
  const set = (patch: Partial<Draft>) => setD((x) => ({ ...x, ...patch }))
  const banner = d.kind === 'banner'

  const send = async () => {
    setBusy(true)
    setError(null)
    try {
      await api.post('/api/admin/announcements', toRequest(d))
      onPosted(banner ? 'Banner posted. It shows above every page.' : 'Notification sent to every member.')
      setD(BLANK)
      setTried(false)
      onOpenChange(false)
    } catch (e) {
      setError(errText(e))
    } finally {
      setBusy(false)
    }
  }
  const submit = () => {
    setTried(true)
    if (Object.keys(p).length) return
    if (banner) void send()
    else setAsking(true)
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" size="lg" className="ani2-sheet">
        <SheetHeader>
          <SheetTitle>New announcement</SheetTitle>
          <SheetDescription>Short and plain. Tone says what kind of news it is; it isn't decoration.</SheetDescription>
        </SheetHeader>
        <SheetBody className="ani2-form">
          <fieldset className="ani2-kinds">
            <legend className="ani2-label">Kind</legend>
            {(
              [
                ['banner', 'Banner', 'The bar above every page, until it ends.', Flag],
                ['broadcast', 'Notification', 'Sent once to every member.', Bell],
              ] as const
            ).map(([v, label, hint, icon]) => (
              <label key={v} className="ani2-card" data-on={d.kind === v || undefined}>
                <input type="radio" name="ani2-kind" value={v} checked={d.kind === v} onChange={() => set({ kind: v })} className="ani2-radio" />
                <Icon icon={icon} size={20} />
                <span>
                  <span className="ani2-card-title">{label}</span>
                  <span className="ani2-card-hint">{hint}</span>
                </span>
              </label>
            ))}
          </fieldset>
          <TextField label="Message" value={d.body} onValueChange={(v) => set({ body: v })} maxLength={MESSAGE_MAX} required multiline rows={3} error={tried ? (p.body ?? null) : null} />
          <TextField label="Title" description="Optional. Shown in bold before the message." value={d.title} onValueChange={(v) => set({ title: v })} maxLength={120} error={tried ? (p.title ?? null) : null} />
          <TextField label="Link" description="Optional. A path like /contests, or an address starting with https://." value={d.link} onValueChange={(v) => set({ link: v })} trimPaste error={p.link && (tried || d.link.length > 3) ? p.link : null} />
          <div className="ani2-field">
            <span className="ani2-label" id="ani2-tone">
              Tone
            </span>
            <Segmented label="Tone" value={d.tone} onValueChange={(v) => set({ tone: v })} options={TONES} size="sm" />
          </div>
          {banner && (
            <div className="ani2-field">
              <span className="ani2-label">Ends</span>
              <Segmented label="Ends" value={d.ends} onValueChange={(v) => set({ ends: v })} options={ENDS} size="sm" />
              {d.ends === 'custom' && <TextField label="After how many days" type="number" inputMode="numeric" value={d.customDays} onValueChange={(v) => set({ customDays: v })} error={p.customDays ?? null} />}
            </div>
          )}
          {banner && isOwner && <SwitchField label="Pin" description="Members can't dismiss a pinned banner. Only you can change or remove it." checked={d.pinned} onCheckedChange={(v) => set({ pinned: v })} />}
          <section className="ani2-preview" aria-label="Preview">
            <p className="ani2-label">Preview</p>
            {d.body.trim() ? (
              banner ? (
                <div className="ani2-bar">
                  <BannerBar tone={d.tone} icon="bell">
                    {d.title.trim() && <span className="mr-1.5 font-semibold">{d.title.trim()}</span>}
                    <span>{d.body.trim()}</span>
                    {d.link.trim() && <span className="ani2-open"> Open →</span>}
                  </BannerBar>
                </div>
              ) : (
                <div className="ani2-note-preview">
                  <Icon icon={Bell} size={16} />
                  <span>
                    {d.title.trim() && <strong className="ani2-block">{d.title.trim()}</strong>}
                    {d.body.trim()}
                  </span>
                </div>
              )
            ) : (
              <p className="ani2-quiet">Write a message to see it.</p>
            )}
          </section>
          {error && (
            <p className="ani2-error" role="alert">
              {error}
            </p>
          )}
        </SheetBody>
        <SheetFooter className="ani2-foot">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={busy}>
            {busy ? (banner ? 'Posting…' : 'Sending…') : banner ? 'Post banner' : 'Send notification'}
          </Button>
        </SheetFooter>
      </SheetContent>
      <ConfirmDialog
        open={asking}
        onOpenChange={setAsking}
        tone="primary"
        title={sendQuestion(members)}
        description="Every member gets it once, on every device that allows notifications."
        actionLabel="Send notification"
        onConfirm={async () => {
          await send()
          setAsking(false)
        }}
      />
    </Sheet>
  )
}
