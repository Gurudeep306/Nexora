/*
  Jobs: the small dialogs the pages share. Save a search (a name made from its
  own filters, and whether to be told about new openings) and the skills the
  member knows (every skill our reader finds in postings, grouped, with a
  search). Loaded when first opened.
*/
import { useEffect, useMemo, useState } from 'react'
import { Check, X } from '@/components/icon/lucide'
import { Button } from '@/components/sc/button'
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/sc/dialog'
import { Input } from '@/components/sc/input'
import { Switch } from '@/components/sc/switch'
import { ErrorRow } from '@/components/page/ErrorRow'
import { RowsSkeleton } from '@/components/page/Skeletons'
import { useApi } from '@/hooks/useApi'
import { enablePush, pushState, type PushState } from '@/lib/push'
import { jobsApi } from './jobsApi'
import { useJobsMe } from './useJobsMe'
import type { SavedSearch, SkillRef } from './jobsData'

/** "Alerts reach your Inbox" with, where this device can, a way to get them here too. */
export function DeviceAlerts() {
  const [state, setState] = useState<PushState | null>(null)
  useEffect(() => {
    void pushState().then(setState)
  }, [])
  if (state === null || state === 'unsupported') return <p className="jb-note">Alerts reach your Inbox, at most twice a day for each search.</p>
  if (state === 'on') return <p className="jb-note">Alerts reach your Inbox and this device, at most twice a day for each search.</p>
  if (state === 'denied') return <p className="jb-note">Alerts reach your Inbox. To get them on this device too, allow notifications for this site in the browser’s settings.</p>
  return (
    <p className="jb-note">
      Alerts reach your Inbox.{' '}
      <button type="button" className="jb-clear" onClick={() => void enablePush().then(setState, () => setState('denied'))}>
        Send them to this device too
      </button>
    </p>
  )
}

export function SaveSearchDialog({ open, onOpenChange, suggested, query, had }: { open: boolean; onOpenChange: (v: boolean) => void; suggested: string; query: string; had?: SavedSearch }) {
  const me = useJobsMe()
  const [name, setName] = useState(had?.name ?? suggested)
  const [alert, setAlert] = useState(had?.alert ?? true)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const save = async () => {
    setBusy(true)
    setErr(null)
    try {
      await (had ? me.changeSearch(had.id, { name: name.trim(), alert }) : me.saveSearch(name.trim(), query, alert))
      onOpenChange(false)
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-area="career">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (name.trim() && !busy) void save()
          }}
        >
          <DialogHeader>
            <DialogTitle>{had ? 'Saved search' : 'Save this search'}</DialogTitle>
            <DialogDescription>Open it again in one tap, and hear when something new matches.</DialogDescription>
          </DialogHeader>
          <DialogBody>
            <div className="jd-form">
              <label className="jd-label" htmlFor="jd-name">
                Name
              </label>
              <Input id="jd-name" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} autoComplete="off" />
              <label className="jd-switch">
                <span>
                  Tell me about new openings
                  <small>Only ones first seen after today’s list</small>
                </span>
                <Switch checked={alert} onCheckedChange={(v) => setAlert(!!v)} />
              </label>
              {alert && <DeviceAlerts />}
              {err && <ErrorRow message={err} compact />}
            </div>
          </DialogBody>
          <DialogFooter>
            {had && (
              <button type="button" className="jp-reset jd-clear" onClick={() => void me.removeSearch(had.id).then(() => onOpenChange(false), (e: Error) => setErr(e.message))}>
                <X aria-hidden="true" /> Remove
              </button>
            )}
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={busy || !name.trim()}>
              {busy ? 'Saving…' : had ? 'Save' : 'Save search'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function SkillsDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const me = useJobsMe()
  const list = useApi(() => jobsApi.skillList(), [], { cacheKey: 'jobs:skill-list' })
  const [picked, setPicked] = useState<SkillRef[]>(me.skills)
  // Offered on the first time; afterwards as they left it.
  const [weekly, setWeekly] = useState(me.skills.length ? me.weekly : true)
  const [q, setQ] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const on = useMemo(() => new Set(picked.map((s) => s.id)), [picked])
  const toggle = (s: SkillRef) => setPicked((xs) => (on.has(s.id) ? xs.filter((x) => x.id !== s.id) : [...xs, { id: s.id, name: s.name }]))
  const groups = useMemo(() => {
    const t = q.trim().toLowerCase()
    return Object.entries(list.data?.groups ?? {})
      .map(([id, label]) => ({ id, label, items: (list.data?.skills ?? []).filter((s) => s.group === id && (!t || s.name.toLowerCase().includes(t))) }))
      .filter((g) => g.items.length)
  }, [list.data, q])
  const save = async () => {
    setBusy(true)
    setErr(null)
    try {
      await me.setSkills(picked, weekly && picked.length > 0)
      onOpenChange(false)
    } catch (e) {
      setErr(`Couldn't save your skills. ${(e as Error).message}`)
    } finally {
      setBusy(false)
    }
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="jd-skills" data-area="career">
        <DialogHeader>
          <DialogTitle>Skills you know</DialogTitle>
          <DialogDescription>Openings then show how many of your skills they ask for. Only you see this.</DialogDescription>
        </DialogHeader>
        <DialogBody>
          <Input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a skill" aria-label="Find a skill" autoComplete="off" />
          {list.error && !list.data ? (
            <ErrorRow message="Couldn't load the skills." onRetry={list.refetch} />
          ) : !list.data ? (
            <RowsSkeleton rows={6} />
          ) : (
            <div className="jd-groups">
              {groups.map((g) => (
                <section key={g.id} aria-label={g.label}>
                  <h3>{g.label}</h3>
                  <div className="jd-chips">
                    {g.items.map((s) => (
                      <button key={s.id} type="button" className="jd-chip" aria-pressed={on.has(s.id)} onClick={() => toggle(s)}>
                        {on.has(s.id) && <Check aria-hidden="true" />}
                        {s.name}
                      </button>
                    ))}
                  </div>
                </section>
              ))}
              {!groups.length && <p className="jb-note">No skill called “{q.trim()}”.</p>}
            </div>
          )}
          {err && <ErrorRow message={err} compact />}
        </DialogBody>
        <label className="jd-switch jd-weekly">
          <span>
            Weekly summary
            <small>Every Monday morning: how many new openings ask for these skills</small>
          </span>
          <Switch checked={weekly} onCheckedChange={(v) => setWeekly(!!v)} />
        </label>
        <DialogFooter>
          {picked.length > 0 && (
            <button type="button" className="jp-reset jd-clear" onClick={() => setPicked([])}>
              <X aria-hidden="true" /> Clear {picked.length}
            </button>
          )}
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" onClick={() => void save()} disabled={busy || !list.data}>
            {busy ? 'Saving…' : picked.length ? `Save ${picked.length} skill${picked.length === 1 ? '' : 's'}` : 'Save'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
