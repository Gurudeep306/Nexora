/*
  The right panel (docs/redesign/02-shell.md §8): one container that Ask,
  the Inbox and quick chat share, so they sit beside any page without
  covering it.

    ≥ 1280      docked: a column on the right (360–560, default 400); the
                page reflows once; resize from its left edge
    1024–1279   floating: 400 × min(640, 100dvh − 64), 16px from the right,
                56px from the top (also when the person chose "Float")
    < 1024      a sheet: Base UI Drawer from the bottom (phones) or the
                right (tablets)

  Docked or floating it is a complementary <aside>, not modal (focus moves
  in on open; F6 cycles regions); as a sheet it is modal. One panel at a
  time; which one, its width and dock/float are remembered (shellStore).
*/
import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type PointerEvent, type ReactNode, type Ref } from 'react'
import { Drawer, DrawerContent, DrawerTitle } from '@/components/sc/drawer'
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/sc/dropdown-menu'
import { Button } from '@/components/sc/button'
import { Icon } from '@/components/icon/Icon'
import { MoreHorizontal, X } from '@/components/icon/lucide'
import { PageErrorBoundary } from '../feedback/PageError'
import { RIGHT_DEFAULT, RIGHT_MAX, RIGHT_MIN, setDevice, useShell } from '../shellStore'

function useMin(width: number): boolean {
  return useSyncExternalStore(
    (cb) => {
      const m = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(`(min-width: ${width}px)`) : null
      m?.addEventListener('change', cb)
      return () => m?.removeEventListener('change', cb)
    },
    () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(`(min-width: ${width}px)`).matches : true),
    () => true,
  )
}

export type PanelMode = 'dock' | 'float' | 'sheet'

/** How the panel is drawn at this width and with the person's choice. */
export function usePanelMode(): PanelMode {
  const { device } = useShell()
  const wide = useMin(1280)
  const desk = useMin(1024)
  if (!desk) return 'sheet'
  if (!wide) return 'float'
  return device.askMode === 'float' ? 'float' : 'dock'
}

export interface RightPanelProps {
  open: boolean
  onClose: () => void
  title: string
  /** Plain context under or beside the title ("On: Two Sum · Hint 2 of 6"). */
  context?: ReactNode
  /** Items for the ⋯ menu. */
  menu?: ReactNode
  children: ReactNode
  panelRef?: Ref<HTMLElement>
}

function Resize({ width }: { width: number }) {
  const drag = useRef<{ x: number; w: number } | null>(null)
  const [live, setLive] = useState<number | null>(null)
  const set = (w: number) => setDevice({ rightWidth: Math.round(Math.min(RIGHT_MAX, Math.max(RIGHT_MIN, w))) })
  useEffect(() => {
    if (live !== null) document.documentElement.style.setProperty('--rp-live', `${live}px`)
    else document.documentElement.style.removeProperty('--rp-live')
  }, [live])
  return (
    <div
      className="rp-resize"
      role="separator"
      aria-orientation="vertical"
      aria-label="Resize panel"
      aria-valuemin={RIGHT_MIN}
      aria-valuemax={RIGHT_MAX}
      aria-valuenow={live ?? width}
      tabIndex={0}
      onPointerDown={(e: PointerEvent<HTMLDivElement>) => {
        if (e.button !== 0) return
        e.preventDefault()
        e.currentTarget.setPointerCapture(e.pointerId)
        drag.current = { x: e.clientX, w: width }
      }}
      onPointerMove={(e) => {
        const d = drag.current
        if (d) setLive(Math.min(RIGHT_MAX, Math.max(RIGHT_MIN, d.w - (e.clientX - d.x))))
      }}
      onPointerUp={() => {
        if (live !== null) set(live)
        drag.current = null
        setLive(null)
      }}
      onPointerCancel={() => {
        drag.current = null
        setLive(null)
      }}
      onDoubleClick={() => setDevice({ rightWidth: RIGHT_DEFAULT })}
      onKeyDown={(e: KeyboardEvent<HTMLDivElement>) => {
        const step = e.shiftKey ? 32 : 8
        if (e.key === 'ArrowLeft') set(width + step)
        else if (e.key === 'ArrowRight') set(width - step)
        else if (e.key === 'Home') set(RIGHT_MIN)
        else if (e.key === 'End') set(RIGHT_MAX)
        else return
        e.preventDefault()
      }}
    />
  )
}

function Head({ title, context, menu, onClose, titleId }: { title: string; context?: ReactNode; menu?: ReactNode; onClose: () => void; titleId: string }) {
  return (
    <header className="rp-head">
      <h2 id={titleId} className="rp-title">
        {title}
      </h2>
      {context && <span className="rp-context">{context}</span>}
      <span className="rp-actions">
        {menu && (
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`${title} options`} />}>
              <Icon icon={MoreHorizontal} size={16} />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">{menu}</DropdownMenuContent>
          </DropdownMenu>
        )}
        <Button variant="ghost" size="icon-sm" aria-label={`Close ${title}`} onClick={onClose}>
          <Icon icon={X} size={16} />
        </Button>
      </span>
    </header>
  )
}

export function RightPanel({ open, onClose, title, context, menu, children, panelRef }: RightPanelProps) {
  const mode = usePanelMode()
  const { device } = useShell()
  const titleId = `rp-title-${title.toLowerCase().replace(/\W+/g, '-')}`

  if (mode === 'sheet') {
    return (
      <Drawer open={open} onOpenChange={(o) => !o && onClose()} swipeDirection={typeof window !== 'undefined' && window.innerWidth >= 768 ? 'right' : 'down'}>
        <DrawerContent className="rp-sheet" aria-labelledby={titleId}>
          <DrawerTitle className="sr-only">{title}</DrawerTitle>
          <Head title={title} context={context} menu={menu} onClose={onClose} titleId={titleId} />
          <div className="rp-body">
            <PageErrorBoundary kind="panel">{children}</PageErrorBoundary>
          </div>
        </DrawerContent>
      </Drawer>
    )
  }
  if (!open) return null
  return (
    <aside
      ref={panelRef}
      className="rp"
      data-mode={mode}
      aria-labelledby={titleId}
      style={mode === 'dock' ? { ['--rp-w' as string]: `${device.rightWidth}px` } : undefined}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && !e.defaultPrevented) {
          e.stopPropagation()
          onClose()
        }
      }}
    >
      {mode === 'dock' && <Resize width={device.rightWidth} />}
      <Head title={title} context={context} menu={menu} onClose={onClose} titleId={titleId} />
      <div className="rp-body">
        <PageErrorBoundary kind="panel">{children}</PageErrorBoundary>
      </div>
    </aside>
  )
}
