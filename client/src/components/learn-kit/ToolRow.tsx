/*
  ToolRow — the reader's tools as text buttons: at most four in sight, the
  rest under ⋯ (docs/redesign/03-learn.md §A5). No icons on labelled buttons
  (D21). Every row of the ⋯ menu shows its key.

    <ToolRow
      tools={[{ id: 'listen', label: 'Listen', onSelect }, { id: 'save', label: 'Save', pressed: saved, onSelect }]}
      more={[{ id: 'focus', label: 'Focus', keys: 'f', onSelect }, …]} />

  The page wires each action (Save goes through mutate() with Undo); the row
  only draws them. Signed out, `needsSignIn` tools say "Sign in to …".
*/
import { Fragment, useRef, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/sc/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuTrigger } from '@/components/sc/dropdown-menu'
import { KbdShortcut } from '@/components/sc/kbd'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/sc/tooltip'
import { cn } from '@/lib/utils'

export interface Tool {
  id: string
  label: string
  onSelect: () => void
  /** Save and Highlight are toggles (aria-pressed). */
  pressed?: boolean
  /** Its key in the shortcut sheet ("h"). */
  keys?: string
  /** Needs an account: signed out it links to sign-in. */
  needsSignIn?: boolean
  /** Hidden when the browser can't do it (Translate). */
  hidden?: boolean
  /** Draws a separator before this ⋯ row. */
  groupStart?: boolean
}

export interface ToolRowProps {
  tools: Tool[]
  more?: Tool[]
  signedIn?: boolean
  /** Where "Sign in to …" goes back to. */
  next?: string
  className?: string
}

const MAX_VISIBLE = 4

export function ToolRow({ tools, more = [], signedIn = true, next, className }: ToolRowProps) {
  const row = useRef<HTMLDivElement>(null)
  const shown = tools.filter((t) => !t.hidden)
  const visible = shown.slice(0, MAX_VISIBLE - (more.length ? 1 : 0))
  const overflow = [...shown.slice(visible.length), ...more.filter((t) => !t.hidden)]

  // Roving tab stop: one Tab into the row, arrows move inside it.
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'Home' && e.key !== 'End') return
    const items = [...(row.current?.querySelectorAll<HTMLElement>('[data-lk-tool]') ?? [])]
    const at = items.indexOf(document.activeElement as HTMLElement)
    if (at < 0) return
    e.preventDefault()
    const to = e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1 : (at + (e.key === 'ArrowRight' ? 1 : -1) + items.length) % items.length
    items.forEach((el, i) => (el.tabIndex = i === to ? 0 : -1))
    items[to]?.focus()
  }
  const navigate = useNavigate()
  const signIn = `/auth${next ? `?next=${encodeURIComponent(next)}` : ''}`

  return (
    <div ref={row} role="toolbar" aria-label="Lesson tools" className={cn('lk-tools', className)} onKeyDown={onKey}>
      {visible.map((t, i) =>
        t.needsSignIn && !signedIn ? (
          <Tooltip key={t.id}>
            <TooltipTrigger
              render={<Button variant="ghost" size="sm" data-lk-tool="" tabIndex={i === 0 ? 0 : -1} onClick={() => navigate(signIn)} />}
            >
              {t.label}
            </TooltipTrigger>
            <TooltipContent>Sign in to {t.label.toLowerCase()}</TooltipContent>
          </Tooltip>
        ) : (
          <Button
            key={t.id}
            variant="ghost"
            size="sm"
            data-lk-tool=""
            tabIndex={i === 0 ? 0 : -1}
            aria-pressed={t.pressed === undefined ? undefined : t.pressed}
            onClick={t.onSelect}
          >
            {t.label}
          </Button>
        ),
      )}
      {overflow.length > 0 && (
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" size="sm" data-lk-tool="" tabIndex={visible.length ? -1 : 0} />}>
            <span aria-hidden>⋯</span>
            <span className="sr-only">More tools</span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="lk-tools-menu">
            {overflow.map((t) => (
              <Fragment key={t.id}>
                {t.groupStart && <DropdownMenuSeparator />}
                <DropdownMenuItem
                  onClick={t.needsSignIn && !signedIn ? () => navigate(signIn) : t.onSelect}
                  aria-pressed={t.pressed === undefined ? undefined : t.pressed}
                >
                  {t.needsSignIn && !signedIn ? `Sign in to ${t.label.toLowerCase()}` : t.label}
                  {t.keys && (
                    <DropdownMenuShortcut>
                      <KbdShortcut keys={t.keys} />
                    </DropdownMenuShortcut>
                  )}
                </DropdownMenuItem>
              </Fragment>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  )
}
