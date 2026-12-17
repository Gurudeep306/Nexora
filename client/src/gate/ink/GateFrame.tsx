/*
  The GATE section frame under Nexora Ink (docs/redesign/04-practice-gate.md
  §3.0.1): one calm frame for every GATE page except the exam console.

    GATE CSE ▾                                  CS1 · Sat 6 Feb · 52 days   section row
    Home  Past questions  Tests  Review 18  …  Leaderboard                  underline nav
    Past questions                                         [Practise]       page header

  The paper menu and the countdown own the section row; the page owns its one
  primary, which on a phone moves to a sticky bar above the tab bar. The nav
  is every section in one row (never a "More" menu); on a phone it scrolls
  inside itself with the current tab in view.

  Keys inside GATE (when single-letter keys are on and focus is not in a
  field): 1–9 and 0 open the ten sections, e opens the paper menu.
*/
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { tinykeys } from 'tinykeys'
import { PageHeader } from '@/components/page/PageHeader'
import { isTyping } from '@/components/shell/keys/keymap'
import { useShell } from '@/components/shell/shellStore'
import { useViewport } from '@/components/shell/useViewport'
import { useAuth } from '@/context/AuthContext'
import { GATE_NAV, activeNavId } from '@/gate/shell/nav'
import { useReviewDue } from '@/gate/shell/useGateData'
import { ExamCountdown } from './ExamCountdown'
import { PaperMenu } from './PaperMenu'
import './gate-ink.css'
import './gate-pages-ink.css'

export interface GateFrameProps {
  title: string
  /** One line under the title: a true fact with its scope (≤ 90 characters). */
  fact?: ReactNode
  /** The page's one primary action. */
  primary?: ReactNode
  /** At most one secondary action. */
  secondary?: ReactNode
  /** The page draws its own title row (the notes reader). */
  bare?: boolean
  children: ReactNode
}

function GateNav() {
  const { pathname } = useLocation()
  const { user } = useAuth()
  const review = useReviewDue()
  const current = activeNavId(pathname)
  const nav = useRef<HTMLElement>(null)
  // On a phone the row scrolls: keep the current section in view.
  useEffect(() => {
    // Scroll the row itself (never the page), so the whole tab and a little of the next show.
    const n = nav.current
    const tab = n?.querySelector<HTMLElement>('[aria-current="page"]')
    if (!n || !tab) return
    const left = tab.offsetLeft - n.offsetLeft
    const right = left + tab.offsetWidth
    if (left < n.scrollLeft) n.scrollLeft = Math.max(0, left - 24)
    else if (right > n.scrollLeft + n.clientWidth) n.scrollLeft = right - n.clientWidth + 48
  }, [current])
  const due = user && typeof review.data === 'number' && review.data > 0 ? review.data : 0
  return (
    <div className="gfi-nav-wrap">
    <nav ref={nav} className="ph-tabs gfi-nav" aria-label="GATE sections">
      {GATE_NAV.map((item) => (
        <Link key={item.id} to={item.to} className="ph-tab" aria-current={item.id === current ? 'page' : undefined} title={item.hint}>
          {item.label}
          {item.id === 'review' && due > 0 && <span className="gfi-count-in tnum"> {due}</span>}
        </Link>
      ))}
    </nav>
    </div>
  )
}

/** The GATE keys: 1–9 and 0 for the ten sections, e for the paper menu. */
function useGateKeys(openPaper: () => void) {
  const navigate = useNavigate()
  const { account } = useShell()
  const latest = useRef(openPaper)
  useEffect(() => {
    latest.current = openPaper
  })
  useEffect(() => {
    if (!account.singleKeys) return
    const map: Record<string, (e: KeyboardEvent) => void> = {}
    const guard = (run: () => void) => (e: KeyboardEvent) => {
      if (isTyping(e.target) || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return
      e.preventDefault()
      run()
    }
    GATE_NAV.forEach((item, i) => {
      map[String((i + 1) % 10)] = guard(() => navigate(item.to))
    })
    map.e = guard(() => latest.current())
    return tinykeys(window, map)
  }, [account.singleKeys, navigate])
}

export function GateFrame({ title, fact, primary, secondary, bare, children }: GateFrameProps) {
  const viewport = useViewport()
  const phone = viewport === 'phone'
  const [paperOpen, setPaperOpen] = useState(false)
  useGateKeys(() => setPaperOpen(true))
  return (
    <div className="gfi" data-ui="gate-frame" data-action-bar={(phone && !!primary) || undefined}>
      <div className="gfi-row">
        <PaperMenu open={paperOpen} onOpenChange={setPaperOpen} />
        <ExamCountdown />
      </div>
      <GateNav />
      {!bare && <PageHeader title={title} fact={fact} primary={phone ? undefined : primary} secondary={secondary} />}
      <div className="gfi-body">{children}</div>
      {phone && primary && <div className="gfi-actionbar">{primary}</div>}
    </div>
  )
}
