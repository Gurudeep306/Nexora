/*
  The account row and its menu (docs/redesign/02-shell.md §3): the person's
  monogram or photo, name, and "Level 4 · Byte" (hidden when "Show XP and
  levels" is off, D26). The menu opens upward: Profile, Settings,
  Appearance (Light / Dark, D39), Keyboard shortcuts, Do not disturb, Get the
  app (computers only, never inside the app), staff items, then Sign out.
  Ported from components/layout/UserMenu.tsx; "Avatar studio" and
  "Achievements" are gone (D22; Achievements is a tab of Progress).
*/
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { useSite } from '@/context/SiteContext'
import { useTheme } from '@/context/ThemeContext'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
} from '@/components/sc/dropdown-menu'
import { PersonAvatar } from '@/components/sc/avatar'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/sc/tooltip'
import { Icon } from '@/components/icon/Icon'
import { ChevronsUpDown } from '@/components/icon/lucide'
import { tierFor } from '@/components/ui/RankGlyph'
import { openShortcuts } from '@/components/layout/ShortcutsDialog'
import { DESKTOP_DOWNLOADS, detectDesktopOs, inDesktopApp } from '@/lib/desktopApp'
import { PLANS, focus, useFocus } from '@/lib/focusTimer'
import { setAccount, useShell } from './shellStore'

function displayName(user: { username: string; display_name?: unknown }): string {
  return typeof user.display_name === 'string' && user.display_name.trim() ? user.display_name : user.username
}

export function SidebarAccount({ rail }: { rail: boolean }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { isStaff, isOwner, previewAsMember, setPreviewAsMember } = useSite()
  const { mode, setAppearance } = useTheme()
  const { account } = useShell()
  const timer = useFocus()
  if (!user) return null
  const name = displayName(user)
  const level = Number(user.level) || 1
  const levelLine = account.showLevel ? `Level ${level} · ${tierFor(level).name}` : null
  const photo = typeof user.avatar_url === 'string' ? user.avatar_url : null
  const os = inDesktopApp() ? null : detectDesktopOs()

  const trigger = (
    <DropdownMenuTrigger className="sb-account">
      <PersonAvatar name={name} src={photo} id={user.id ?? user.username} size="sm" decorative />
      {/* Folded rail: the name is hidden text, not an aria-label, so the monogram never contradicts it (axe label-content-name-mismatch). */}
      {rail && <span className="sr-only">Account: {name}</span>}
      {!rail && (
        <>
          <span className="sb-account-text">
            <span className="sb-account-name">{name}</span>
            <span className="sb-account-line">{account.dnd ? 'Do not disturb' : levelLine}</span>
          </span>
          <Icon icon={ChevronsUpDown} size={16} className="sb-account-chevron" />
        </>
      )}
    </DropdownMenuTrigger>
  )

  return (
    <DropdownMenu>
      {rail ? (
        <Tooltip>
          <TooltipTrigger render={trigger} />
          <TooltipContent side="right">{name}</TooltipContent>
        </Tooltip>
      ) : (
        trigger
      )}
      <DropdownMenuContent side={rail ? 'right' : 'top'} align={rail ? 'end' : 'start'} className="sb-account-menu">
        <div className="sb-account-head">
          <PersonAvatar name={name} src={photo} id={user.id ?? user.username} decorative />
          <span className="sb-account-text">
            <span className="sb-account-name">{name}</span>
            <span className="sb-account-line">@{user.username}</span>
          </span>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => navigate('/profile')}>Profile</DropdownMenuItem>
          <DropdownMenuItem onClick={() => navigate('/settings')}>
            Settings
            <DropdownMenuShortcut>G S</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>Appearance</DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuRadioGroup value={mode} onValueChange={(v) => setAppearance(v === 'light' ? 'light' : 'dark')}>
                <DropdownMenuRadioItem value="light">Light</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="dark">Dark</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuItem onClick={openShortcuts}>
            Keyboard shortcuts
            <DropdownMenuShortcut>?</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger disabled={timer.phase !== 'idle'}>Start focus timer</DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              {PLANS.map((p) => (
                <DropdownMenuItem
                  key={p.id}
                  onClick={() => {
                    focus.setPlan(p.id)
                    focus.start()
                  }}
                >
                  {p.focus} minutes, then {p.rest} off
                </DropdownMenuItem>
              ))}
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuCheckboxItem checked={account.dnd} onCheckedChange={(on) => setAccount({ dnd: !!on })}>
            Do not disturb
          </DropdownMenuCheckboxItem>
          {os && (
            <DropdownMenuItem onClick={() => window.open(DESKTOP_DOWNLOADS[os], '_blank', 'noopener')}>
              Get the app for {os === 'mac' ? 'Mac' : 'Windows'}
            </DropdownMenuItem>
          )}
        </DropdownMenuGroup>
        {(isStaff || previewAsMember) && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel>Staff</DropdownMenuLabel>
              {isStaff && (
                <DropdownMenuItem onClick={() => navigate('/admin')}>
                  Admin
                  <DropdownMenuShortcut>G A</DropdownMenuShortcut>
                </DropdownMenuItem>
              )}
              {isOwner && !previewAsMember && <DropdownMenuItem onClick={() => setPreviewAsMember(true)}>View as member</DropdownMenuItem>}
              {previewAsMember && <DropdownMenuItem onClick={() => setPreviewAsMember(false)}>Exit member preview</DropdownMenuItem>}
            </DropdownMenuGroup>
          </>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={async () => {
            await logout()
            navigate('/auth')
          }}
        >
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
