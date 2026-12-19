/*
  The sidebar's resize handle (docs/redesign/02-shell.md §3): a vertical
  separator, 4px visual and 8px hit area, invisible until hover. Drag between
  200 and 320px; below 160 it snaps to the rail, and dragging the rail wider
  than 120 snaps back to expanded at 248. Double-click resets to 248.
  Keyboard: ←/→ by 8px (Shift 32), Home 200, End 320, Enter toggles the rail.
*/
import { useRef, type KeyboardEvent, type PointerEvent } from 'react'
import { announce } from '@/lib/announce'
import { SIDEBAR_DEFAULT, SIDEBAR_MAX, SIDEBAR_MIN, setDevice, type SidebarMode } from './shellStore'

const SNAP_TO_RAIL = 160
const SNAP_TO_EXPANDED = 120

export function SidebarResize({ mode, width, onLive }: { mode: SidebarMode; width: number; onLive: (w: number | null) => void }) {
  const drag = useRef<{ x: number; w: number; mode: SidebarMode; last: number } | null>(null)

  const finish = (w: number, from: SidebarMode) => {
    onLive(null)
    if (from === 'expanded' && w < SNAP_TO_RAIL) {
      setDevice({ sidebar: 'rail', sidebarNarrow: 'rail' })
      announce('Sidebar collapsed to icons')
      return
    }
    if (from === 'rail') {
      if (w > SNAP_TO_EXPANDED) {
        setDevice({ sidebar: 'expanded', sidebarWidth: SIDEBAR_DEFAULT })
        announce('Sidebar expanded')
      }
      return
    }
    setDevice({ sidebarWidth: Math.round(Math.min(SIDEBAR_MAX, Math.max(SIDEBAR_MIN, w))) })
  }

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    const start = mode === 'rail' ? 56 : width
    drag.current = { x: e.clientX, w: start, mode, last: start }
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d) return
    const w = d.w + (e.clientX - d.x)
    d.last = w
    if (d.mode === 'expanded') onLive(Math.min(SIDEBAR_MAX, Math.max(SNAP_TO_RAIL, w)))
  }
  const onPointerUp = () => {
    const d = drag.current
    drag.current = null
    if (d) finish(d.last, d.mode)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 32 : 8
    let next: number | null = null
    if (e.key === 'ArrowLeft') next = width - step
    else if (e.key === 'ArrowRight') next = width + step
    else if (e.key === 'Home') next = SIDEBAR_MIN
    else if (e.key === 'End') next = SIDEBAR_MAX
    else if (e.key === 'Enter') {
      e.preventDefault()
      const to = mode === 'rail' ? 'expanded' : 'rail'
      setDevice(to === 'rail' ? { sidebar: 'rail', sidebarNarrow: 'rail' } : { sidebar: 'expanded' })
      announce(to === 'rail' ? 'Sidebar collapsed to icons' : 'Sidebar expanded')
      return
    }
    if (next === null || mode !== 'expanded') return
    e.preventDefault()
    setDevice({ sidebarWidth: Math.min(SIDEBAR_MAX, Math.max(SIDEBAR_MIN, next)) })
  }

  return (
    <div
      className="sb-resize"
      role="separator"
      aria-orientation="vertical"
      aria-label="Resize sidebar"
      aria-valuemin={SIDEBAR_MIN}
      aria-valuemax={SIDEBAR_MAX}
      aria-valuenow={mode === 'rail' ? 56 : width}
      aria-controls="sidebar"
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onDoubleClick={() => {
        setDevice({ sidebar: 'expanded', sidebarWidth: SIDEBAR_DEFAULT })
        onLive(null)
      }}
      onKeyDown={onKeyDown}
    />
  )
}
