/*
  The "?" sheet (docs/redesign/02-shell.md §7): every key in one place, read
  from the keymap and from the page's own actions (the voice Action Graph),
  so what it lists is what works. This page first, then General and Go to;
  a search field filters by label or key; the footer turns single-letter
  shortcuts off (account setting `ui_shell.singleKeys`). Opened by "?",
  the account menu, or openShortcuts().
*/
import { useEffect, useId, useMemo, useState, useSyncExternalStore } from 'react'
import { Dialog, DialogContent, DialogTitle } from '@/components/sc/dialog'
import { Input } from '@/components/sc/input'
import { Kbd } from '@/components/sc/kbd'
import { SwitchField } from '@/components/sc/switch'
import { Button } from '@/components/sc/button'
import { actionsSnapshot, subscribeActions } from '@/voice/actions/registry'
import { useSite } from '@/context/SiteContext'
import { setAccount, useShell } from '../shellStore'
import { KEYMAP, capsFor, spokenKeys, type Binding } from './keymap'

const MAC = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)
export const SHORTCUTS_EVENT = 'nexora:shortcuts'

interface Row {
  id: string
  label: string
  caps: string[]
  sequence: boolean
  single: boolean
}

function fromBinding(b: Binding): Row {
  return { id: b.id, label: b.label, caps: b.caps, sequence: b.keys[0]?.includes(' ') ?? false, single: b.single }
}

/** A page action's key caps (['⌘', 'Enter']) in the keymap's form, so ⌘ shows as Ctrl off Apple. */
function pageCaps(keys: string[]): string[] {
  return keys.map((p) => (/^(⌘|mod|cmd|meta|ctrl|\$mod)$/i.test(p) ? '$mod' : p === 'Enter' ? '↵' : p.length === 1 ? p.toUpperCase() : p))
}
const SHELL_CAPS = new Set(KEYMAP.map((b) => b.caps.join(' ')))

function useActions() {
  return useSyncExternalStore(subscribeActions, actionsSnapshot, actionsSnapshot)
}

function Section({ title, rows, singleOff, filter }: { title: string; rows: Row[]; singleOff: boolean; filter: string }) {
  const id = useId()
  const q = filter.trim().toLowerCase()
  const shown = q ? rows.filter((r) => r.label.toLowerCase().includes(q) || capsFor(r.caps, MAC).join(' ').toLowerCase().includes(q)) : rows
  if (!shown.length) return null
  return (
    <section className="ks-section" aria-labelledby={id}>
      <h3 id={id} className="ks-title">
        {title}
      </h3>
      <dl className="ks-list">
        {shown.map((r) => {
          const off = singleOff && r.single
          const caps = capsFor(r.caps, MAC)
          return (
            <div key={r.id} className="ks-row" data-off={off || undefined}>
              <dt>{r.label}</dt>
              <dd aria-label={`${spokenKeys(r.caps, MAC, r.sequence)}${off ? ', off' : ''}`}>
                {caps.map((c, i) => (
                  <Kbd key={i}>{c}</Kbd>
                ))}
                {off && <span className="ks-off">off</span>}
              </dd>
            </div>
          )
        })}
      </dl>
    </section>
  )
}

export function ShortcutSheet() {
  const [open, setOpen] = useState(false)
  const [filter, setFilter] = useState('')
  const { account } = useShell()
  const { isStaff } = useSite()
  const actions = useActions()

  useEffect(() => {
    const on = () => {
      setFilter('')
      setOpen(true)
    }
    window.addEventListener(SHORTCUTS_EVENT, on)
    return () => window.removeEventListener(SHORTCUTS_EVENT, on)
  }, [])

  const page = useMemo<Row[]>(
    () =>
      actions
        .filter((a) => a.keys?.length && (!a.when || a.when()) && !SHELL_CAPS.has(pageCaps(a.keys!).join(' ')))
        .map((a) => {
          const caps = pageCaps(a.keys!)
          return { id: `page:${a.id}`, label: a.title, caps, sequence: false, single: caps.length === 1 }
        }),
    [actions],
  )
  const general = KEYMAP.filter((b) => b.group === 'General').map(fromBinding)
  const goTo = KEYMAP.filter((b) => b.group === 'Go to' && (isStaff || !b.staff)).map(fromBinding)
  const singleOff = !account.singleKeys
  const q = filter.trim()
  const any = [...page, ...general, ...goTo].some((r) => !q || r.label.toLowerCase().includes(q.toLowerCase()) || capsFor(r.caps, MAC).join(' ').toLowerCase().includes(q.toLowerCase()))

  return (
    <Dialog open={open} onOpenChange={setOpen} guard={false}>
      <DialogContent className="ks-sheet">
        <div className="ks-head">
          <DialogTitle className="ks-heading">Keyboard shortcuts</DialogTitle>
          <Input className="ks-search" type="search" placeholder="Search keys" aria-label="Search keys" value={filter} onChange={(e) => setFilter(e.target.value)} autoFocus />
        </div>
        <div className="ks-body" data-scroll="panel">
          <div className="ks-col">
            <Section title="This page" rows={page} singleOff={singleOff} filter={filter} />
            <Section title="General" rows={general} singleOff={singleOff} filter={filter} />
          </div>
          <div className="ks-col">
            <Section title="Go to" rows={goTo} singleOff={singleOff} filter={filter} />
          </div>
          {!any && <p className="ks-none">No shortcut matches “{q}”.</p>}
        </div>
        <div className="ks-foot">
          <SwitchField
            label="Single-letter shortcuts"
            description="Turn off if they clash with your tools."
            checked={account.singleKeys}
            onCheckedChange={(on) => setAccount({ singleKeys: !!on })}
          />
          <Button variant="ghost" size="sm" onClick={() => window.print()}>
            Print
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
