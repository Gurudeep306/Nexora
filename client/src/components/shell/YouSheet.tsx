/*
  The You sheet (docs/redesign/02-shell.md §5): on phones, everything that is
  not one of the five tabs, one tap further — the account, Progress, Saved,
  Live, Explore, your Shortcuts, Profile, Settings, Light or Dark, Do not
  disturb, Admin for staff, and Sign out last. A Base UI Drawer from the
  bottom (D35), opened by the avatar in the top bar or ?sheet=you.
*/
import { personPicture } from '@/lib/avatar'
import type { RefObject } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Drawer, DrawerContent, DrawerTitle } from '@/components/sc/drawer'
import { PersonAvatar } from '@/components/sc/avatar'
import { Segmented } from '@/components/sc/segmented'
import { SwitchField } from '@/components/sc/switch'
import { Icon } from '@/components/icon/Icon'
import { areaHue } from '@/components/ink/areas'
import { ChevronRight } from '@/components/icon/lucide'
import { tierFor } from '@/components/ui/RankGlyph'
import { useAuth } from '@/context/AuthContext'
import { useSite } from '@/context/SiteContext'
import { useTheme } from '@/context/ThemeContext'
import type { LineIconName } from '@/icons/line/data'
import { AREA_BY_ID } from './nav'
import { setAccount, useShell } from './shellStore'
import { SidebarShortcuts } from './SidebarShortcuts'

function Row({ to, label, icon, onGo }: { to: string; label: string; icon?: LineIconName; onGo: () => void }) {
  return (
    <li>
      <Link to={to} className="you-row" onClick={onGo} data-area={areaHue(to.split('?')[0])}>
        {icon && (
          <span className="pm-tile" data-size="sm" aria-hidden="true">
            <Icon line={icon} size={16} />
          </span>
        )}
        <span className="you-row-label">{label}</span>
        <Icon icon={ChevronRight} size={16} className="you-row-chevron" />
      </Link>
    </li>
  )
}

export function YouSheet({ open, onOpenChange, returnFocus }: { open: boolean; onOpenChange: (open: boolean) => void; returnFocus?: RefObject<HTMLElement | null> }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { isStaff, pathOn } = useSite()
  const { mode, setAppearance } = useTheme()
  const { account } = useShell()
  if (!user) return null
  const close = () => onOpenChange(false)
  const name = typeof user.display_name === 'string' && user.display_name.trim() ? user.display_name : user.username
  const level = Number(user.level) || 1
  const places = (['progress', 'saved', 'live'] as const).map((id) => AREA_BY_ID.get(id)!).filter((a) => pathOn(a.to))

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="you-sheet" finalFocus={returnFocus}>
        <div className="you-head">
          <PersonAvatar name={name} src={personPicture(user)} id={user.id ?? user.username} size="lg" decorative />
          <div className="you-head-text">
            <DrawerTitle className="you-name">{name}</DrawerTitle>
            {account.showLevel && <span className="you-level">Level {level} · {tierFor(level).name}</span>}
          </div>
        </div>
        <div className="you-scroll" data-scroll="panel">
          <ul className="you-list" aria-label="Places">
            {places.map((a) => (
              <Row key={a.id} to={a.to} label={a.label} icon={a.icon} onGo={close} />
            ))}
            <Row to="/explore" label="Explore" icon="explore" onGo={close} />
          </ul>
          <div className="you-shortcuts">
            <SidebarShortcuts rail={false} onNavigate={close} />
          </div>
          <ul className="you-list" aria-label="Account">
            <Row to="/profile" label="Profile" icon="profile" onGo={close} />
            <Row to="/settings" label="Settings" icon="settings" onGo={close} />
            {isStaff && <Row to="/admin" label="Admin" icon="admin" onGo={close} />}
          </ul>
          <div className="you-controls">
            <div className="you-control">
              <span id="you-appearance">Appearance</span>
              <Segmented label="Appearance" size="sm" value={mode} onValueChange={(v) => setAppearance(v)} options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} />
            </div>
            <SwitchField label="Do not disturb" description="Message alerts and sounds stay quiet." checked={account.dnd} onCheckedChange={(on) => setAccount({ dnd: !!on })} />
          </div>
          <button
            type="button"
            className="you-signout"
            onClick={async () => {
              close()
              await logout()
              navigate('/auth')
            }}
          >
            Sign out
          </button>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
