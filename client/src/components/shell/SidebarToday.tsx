/*
  The study card at the top of the sidebar (docs/redesign/polish/research/sidebar.md):
  what a learner checks every day, without opening a page. The streak, the
  level with the XP still needed (hidden when "Show XP and levels" is off,
  D26) and "Continue": the last learning page left (Courses, GATE, Practice
  or Engineering) that is not the one on screen. Everything comes from the
  signed-in user and the recents list already in memory, so the card costs no
  request. Not drawn in the icon rail.
*/
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { Icon } from '@/components/icon/Icon'
import { ArrowRight, Flame } from '@/components/icon/lucide'
import { tierFor } from '@/components/ui/RankGlyph'
import { areaHue } from '@/components/ink/areas'
import { prefetchIntent } from '@/lib/prefetchIntent'
import { areaOf } from './nav'
import { cleanSearch, recentAddress, useRecent, useShell } from './shellStore'
import { NOT_FOUND, split, titleOf } from './SidebarShortcuts'

const STUDY = new Set(['learn', 'gate', 'practice', 'engineering'])

export function SidebarToday({ onNavigate }: { onNavigate?: () => void }) {
  const { user } = useAuth()
  const { pathname, search } = useLocation()
  const { account } = useShell()
  const recent = useRecent()
  if (!user) return null
  const here = `${pathname}${cleanSearch(search)}`
  const next = recent
    .map((to) => recentAddress(...split(to), []))
    .find((to): to is string => !!to && to !== here && STUDY.has(areaHue(split(to)[0])) && titleOf(to) !== NOT_FOUND)

  const streak = Number(user.streak) || 0
  const level = Number(user.level) || 1
  const inLevel = Number(user.xpInLevel) || 0
  const span = Number(user.nextLevelXp) || 0
  const share = span > 0 ? Math.min(1, Math.max(0, inLevel / span)) : 0
  const left = span > 0 ? Math.max(0, span - inLevel) : 0
  const [np, nq] = next ? split(next) : ['', '']
  const nextArea = next ? areaOf(np, nq, { username: user.username }) : null

  return (
    <div className="sb-today" role="group" aria-label="Your day">
      <div className="sb-today-top">
        <span className="sb-today-flame" data-on={streak > 0 || undefined} aria-hidden="true">
          <Icon icon={Flame} size={16} />
        </span>
        <span className="sb-today-text">
          <span className="sb-today-big">{streak > 0 ? `${streak}-day streak` : 'No streak yet'}</span>
          <span className="sb-today-small">{streak > 0 ? 'Study today to keep it' : 'One answer today starts it'}</span>
        </span>
      </div>
      {account.showLevel && (
        <div className="sb-today-level">
          <span className="sb-today-level-line">
            <span>
              Level {level} · {tierFor(level).name}
            </span>
            {span > 0 && <span className="sb-today-xp">{left.toLocaleString('en-IN')} XP to next</span>}
          </span>
          <span className="sb-today-bar" role="progressbar" aria-label={`Level ${level} progress`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(share * 100)}>
            <span className="sb-today-fill" style={{ inlineSize: `${(share * 100).toFixed(1)}%` }} />
          </span>
        </div>
      )}
      <Link
        to={next ?? '/courses'}
        className="sb-today-go"
        data-area={next ? areaHue(np) : 'learn'}
        onClick={onNavigate}
        {...prefetchIntent(next ?? '/courses')}
      >
        <span className="sb-tile" aria-hidden="true">
          <Icon line={nextArea?.icon ?? 'courses'} size={16} />
        </span>
        <span className="sb-today-go-text">
          <span className="sb-today-small">{next ? 'Continue' : 'Start learning'}</span>
          <span className="sb-today-go-title">{next ? titleOf(next) : 'Open Courses'}</span>
        </span>
        <Icon icon={ArrowRight} size={16} className="sb-today-arrow" />
      </Link>
    </div>
  )
}
