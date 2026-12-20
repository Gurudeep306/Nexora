/*
  The phone top bar (docs/redesign/02-shell.md §4, phone): on every page but
  Home (owner, 2026-12-20: no page without a way back) a "‹ Parent" back link (useSmartBack, as BackButton: the page you came from,
  else one level up) with the page title beside it, else the area name as the
  title; on the right Search (⌘K as a full sheet), Ask, Admin for staff, the bell, the timer
  while a block runs (minutes only), and the avatar that opens the You sheet.
  Every target is 44×44.
*/
import { useLocation } from 'react-router-dom'
import { personPicture } from '@/lib/avatar'
import type { RefObject } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { useSite } from '@/context/SiteContext'
import { openAssistantEvent } from '@/context/AgentContext'
import { PersonAvatar } from '@/components/sc/avatar'
import { Icon } from '@/components/icon/Icon'
import { ChevronLeft } from '@/components/icon/lucide'
import { InboxBell } from './inbox/InboxPanel'
import { FocusTimer } from '@/components/layout/FocusTimer'
import { openCommandPalette } from '@/components/layout/palette'
import { shortPlace, useSmartBack } from '@/lib/backNav'
import { useFocus } from '@/lib/focusTimer'
import { usePageCrumbs } from './crumbsStore'

export function PhoneTopBar({ onOpenYou, youRef }: { onOpenYou: () => void; youRef?: RefObject<HTMLButtonElement | null> }) {
  const { user } = useAuth()
  const { featureOn, isStaff } = useSite()
  const trail = usePageCrumbs({ username: user?.username ?? null })
  const back = useSmartBack()
  const timerOn = useFocus().phase !== 'idle'
  // An open chat has its own back arrow in its header (it closes the chat), so the top bar's would be a
  // second arrow beside it (owner, 2026-12-19).
  const { pathname, search } = useLocation()
  const inChat = pathname === '/social' && /[?&]c=/.test(search)
  // Every page but Home has a way back: the page you came from, else one level up (owner, 2026-12-20).
  const deep = !inChat && !!back.target
  const title = trail[trail.length - 1]?.label ?? 'NexoraGuru'
  // The place's name shows only when it fits whole beside the title (about 11 letters at 360 px);
  // otherwise the arrow alone, named by aria-label, so the title is never cut to one letter.
  const place = shortPlace(back.label)
  const showPlace = place.length + title.length <= 11
  const name = typeof user?.display_name === 'string' && user.display_name.trim() ? user.display_name : (user?.username ?? '')

  return (
    <header className="tb tb-phone" data-ui="ink-topbar">
      {deep && (
        <button type="button" className="tb-back" onClick={back.go} aria-label={back.label}>
          <Icon icon={ChevronLeft} size={20} />
          {showPlace && <span className="tb-back-label">{place}</span>}
        </button>
      )}
      <span className="tb-phone-title">{title}</span>
      <div className="tb-actions">
        {timerOn && <FocusTimer />}
        <button type="button" className="tb-icon tb-touch" onClick={() => openCommandPalette()} aria-label="Search">
          <Icon line="search" size={20} />
        </button>
        {featureOn('ai_tutor') && (
          <button type="button" className="tb-icon tb-touch" onClick={() => openAssistantEvent()} aria-label="Ask">
            <Icon line="ask" size={20} />
          </button>
        )}
        {isStaff && (
          <Link to="/admin" className="tb-icon tb-touch" aria-label="Admin">
            <Icon line="admin" size={20} />
          </Link>
        )}
        <InboxBell touch />
        {user && (
          // Named by its hidden text, not aria-label: the monogram's initials are a picture of the person, not a label (WCAG 2.5.3).
          <button ref={youRef} type="button" className="tb-icon tb-touch" onClick={onOpenYou} aria-haspopup="dialog">
            <PersonAvatar name={name} src={personPicture(user)} id={user.id ?? user.username} size="sm" decorative />
            <span className="sr-only">You: account and more</span>
          </button>
        )}
      </div>
    </header>
  )
}

/** Phones: the call sits in a full-width row under the top bar. */
export { CallCapsule as PhoneCallRow } from './call/CallCapsule'
