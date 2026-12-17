/*
  The Nexora Ink top bar (docs/redesign/02-shell.md §4), first part: the
  "Show sidebar" button when the sidebar is hidden, the breadcrumb from the
  nav model (pages refine it with useCrumbs), and on the right the mic, the
  focus timer and the notifications bell. 3.5 adds Ask, the timer capsule and
  the call capsule; 3.10 replaces the bell with the Inbox. The brand, search
  and account live in the sidebar, so the bar never repeats them.
*/
import { lazy, Suspense } from 'react'
import { Link } from 'react-router-dom'
import { BreadcrumbTrail } from '@/components/sc/breadcrumb'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/sc/tooltip'
import { Kbd } from '@/components/sc/kbd'
import { Icon } from '@/components/icon/Icon'
import { PanelLeftOpen } from '@/components/icon/lucide'
import { useAuth } from '@/context/AuthContext'
import { useSite } from '@/context/SiteContext'
import { openAssistantEvent } from '@/context/AgentContext'
import { FocusTimer } from '@/components/layout/FocusTimer'
import { Notifications } from '@/components/layout/Notifications'
import { usePageCrumbs } from './crumbsStore'
import { ASK_KEYS, TOGGLE_KEYS } from './keyLabels'

const VoiceButton = lazy(() => import('@/voice/VoiceButton').then((m) => ({ default: m.VoiceButton })))

export function TopBar({ sidebarHidden, onShowSidebar }: { sidebarHidden: boolean; onShowSidebar: () => void }) {
  const { user } = useAuth()
  const { featureOn } = useSite()
  const trail = usePageCrumbs({ username: user?.username ?? null })
  const items = trail.map((c) => ({ label: c.label, href: c.to }))
  const show = (
    <button type="button" className="tb-icon" onClick={onShowSidebar} aria-label="Show sidebar" aria-controls="sidebar" aria-expanded={false} aria-keyshortcuts="Meta+Backslash Control+Backslash">
      <Icon icon={PanelLeftOpen} size={16} />
    </button>
  )
  return (
    <header className="tb" data-ui="ink-topbar">
      {sidebarHidden && (
        <Tooltip>
          <TooltipTrigger render={show} />
          <TooltipContent side="bottom">
            Show sidebar <Kbd>{TOGGLE_KEYS}</Kbd>
          </TooltipContent>
        </Tooltip>
      )}
      <div className="tb-crumbs">
        {items.length > 1 ? (
          <BreadcrumbTrail items={items} renderLink={(c, children) => <Link to={c.href ?? '/hub'}>{children}</Link>} />
        ) : (
          <span className="tb-page">{items[0]?.label}</span>
        )}
      </div>
      <div className="tb-actions">
        {featureOn('ai_tutor') && (
          <button type="button" className="tb-ask" onClick={() => openAssistantEvent()} aria-keyshortcuts="Meta+J Control+J">
            <Icon line="ask" size={16} />
            Ask
            <Kbd>{ASK_KEYS}</Kbd>
          </button>
        )}
        <Suspense fallback={<span className="tb-slot" aria-hidden="true" />}>
          <VoiceButton />
        </Suspense>
        {user && <FocusTimer />}
        <Notifications />
      </div>
    </header>
  )
}
