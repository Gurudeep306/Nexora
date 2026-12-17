/*
  /inbox (docs/redesign/02-shell.md §9 step 3): the same Inbox as the panel,
  full width in the Ledger template, until phase 11 builds the split view.
  Outside Nexora Ink it goes to today's notifications tab.
*/
import { Navigate } from 'react-router-dom'
import { useInk } from '@/lib/ink'
import { PageHeader } from '@/components/page/PageHeader'
import { LedgerTemplate } from '@/components/page/templates'
import { useInboxBody } from './InboxPanel'

function InkInbox() {
  const { body, menu, inbox } = useInboxBody({ page: true })
  return (
    <LedgerTemplate header={<PageHeader title="Inbox" fact={inbox.unread ? `${inbox.unread} unread` : 'All read'} menu={menu} />}>
      {body}
    </LedgerTemplate>
  )
}

export default function InboxPage() {
  if (!useInk()) return <Navigate to="/social?tab=notifications" replace />
  return <InkInbox />
}
