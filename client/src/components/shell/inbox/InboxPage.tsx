/*
  /inbox (docs/redesign/05 §7): the same Inbox as the right panel, full width.
  Its four views are link tabs in the address (/inbox?view=priority|all|
  snoozed|cleared), "Mark all read" sits in the header, and rows can be
  selected (x, ⇧x for a range, or the row's box) for the bulk bar: Mark read,
  Snooze, Done. Outside Nexora Ink it goes to today's notifications tab.
*/
import { useCallback, useState } from 'react'
import { Navigate, useSearchParams } from 'react-router-dom'
import { useInk } from '@/lib/ink'
import { PageHeader } from '@/components/page/PageHeader'
import { LedgerTemplate } from '@/components/page/templates'
import { Button } from '@/components/sc/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/sc/dropdown-menu'
import { BulkBar } from '@/components/ink/BulkBar'
import { useInboxBody } from './InboxPanel'
import { pageView, selectIds } from './inboxPage'
import { snoozeChoices } from './useInbox'

function InkInbox() {
  const [params] = useSearchParams()
  const view = pageView(params.get('view'))
  const [selected, setSelected] = useState<ReadonlySet<number>>(() => new Set())
  const onSelect = useCallback((ids: number[], on: boolean) => setSelected((s) => selectIds(s, ids, on)), [])
  const clear = useCallback(() => setSelected(new Set()), [])
  // A new view starts with nothing selected.
  const [lastView, setLastView] = useState(view)
  if (lastView !== view) {
    setLastView(view)
    setSelected(new Set())
  }

  const { body, menu, inbox } = useInboxBody({ page: true, pageView: view, selection: { selected, onSelect } })
  const rows = (inbox.groups ?? []).filter((g) => selected.has(g.id))
  const act = (action: Parameters<typeof inbox.triage>[1], until?: number) => {
    inbox.triage(rows, action, { until })
    clear()
  }
  const allRead = (inbox.groups ?? []).every((g) => g.read)

  return (
    <LedgerTemplate
      header={
        <PageHeader
          title="Inbox"
          fact={inbox.unread ? `${inbox.unread} unread` : 'All read'}
          secondary={
            !allRead && view !== 'cleared' ? (
              <Button variant="ghost" onClick={() => void inbox.readAll()}>
                Mark all read
              </Button>
            ) : undefined
          }
          menu={menu}
        />
      }
    >
      {body}
      <BulkBar count={rows.length} onClear={clear}>
        {view === 'snoozed' ? (
          <Button variant="ghost" size="sm" onClick={() => act('unsnooze')}>
            Unsnooze
          </Button>
        ) : view === 'cleared' ? (
          <Button variant="ghost" size="sm" onClick={() => act('undone')}>
            Restore
          </Button>
        ) : (
          <>
            <Button variant="ghost" size="sm" onClick={() => act(rows.every((g) => g.read) ? 'unread' : 'read')}>
              {rows.every((g) => g.read) ? 'Mark unread' : 'Mark read'}
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="ghost" size="sm" />}>Snooze</DropdownMenuTrigger>
              <DropdownMenuContent align="center" side="top">
                {snoozeChoices().map((c) => (
                  <DropdownMenuItem key={c.id} onClick={() => act('snooze', c.at)}>
                    {c.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <Button variant="ghost" size="sm" onClick={() => act('done')}>
              Done
            </Button>
          </>
        )}
      </BulkBar>
    </LedgerTemplate>
  )
}

export default function InboxPage() {
  if (!useInk()) return <Navigate to="/social?tab=notifications" replace />
  return <InkInbox />
}
