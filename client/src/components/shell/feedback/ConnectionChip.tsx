/*
  Offline and the connection chip (docs/redesign/02-shell.md §16): a quiet
  capsule in the top bar, left of Ask, shown only when something is wrong —
  "Offline" when the device has no network, "Reconnecting…" when the live
  connection dropped. Coming back shows "Back online" for 3 s. Changes in
  both directions wait 2 s, so a flapping network does not flicker.
*/
import { useEffect, useRef, useState } from 'react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/sc/popover'
import { Icon } from '@/components/icon/Icon'
import { RefreshCw, WifiOff, Wifi } from '@/components/icon/lucide'
import { useSocket } from '@/lib/socket'

export type Connection = 'ok' | 'offline' | 'reconnecting' | 'back'

const SETTLE_MS = 2000
const BACK_MS = 3000

/** The device's network plus the live socket; offline wins over reconnecting. */
export function useOnline(): Connection {
  const socket = useSocket()
  const hadSocket = useRef(false)
  if (socket) hadSocket.current = true
  const [online, setOnline] = useState(() => typeof navigator === 'undefined' || navigator.onLine !== false)
  useEffect(() => {
    const on = () => setOnline(navigator.onLine)
    window.addEventListener('online', on)
    window.addEventListener('offline', on)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', on)
    }
  }, [])
  const raw: Connection = !online ? 'offline' : hadSocket.current && !socket ? 'reconnecting' : 'ok'
  const [shown, setShown] = useState<Connection>('ok')
  useEffect(() => {
    if (raw === shown || (raw === 'ok' && shown === 'back')) return
    const t = setTimeout(() => setShown(raw === 'ok' && shown !== 'ok' ? 'back' : raw), SETTLE_MS)
    return () => clearTimeout(t)
  }, [raw, shown])
  useEffect(() => {
    if (shown !== 'back') return
    const t = setTimeout(() => setShown('ok'), BACK_MS)
    return () => clearTimeout(t)
  }, [shown])
  return shown
}

export function ConnectionChip({ phone = false }: { phone?: boolean }) {
  const state = useOnline()
  if (state === 'ok') return null
  const text = state === 'offline' ? 'Offline' : state === 'reconnecting' ? 'Reconnecting…' : 'Back online'
  const icon = state === 'offline' ? WifiOff : state === 'reconnecting' ? RefreshCw : Wifi
  return (
    <div className="cn" role="status" data-phone={phone || undefined} data-state={state}>
      <Popover>
        <PopoverTrigger className="cn-chip">
          <Icon icon={icon} size={16} className="cn-icon" />
          {text}
        </PopoverTrigger>
        <PopoverContent align="end" className="cn-card">
          {state === 'offline' ? (
            <p>You’re offline. What you read stays here, and pages you open will load when you’re back.</p>
          ) : state === 'reconnecting' ? (
            <p>The live connection dropped. Messages and alerts will arrive once it is back; nothing you did is lost.</p>
          ) : (
            <p>You’re back online.</p>
          )}
          {state !== 'back' && (
            <button type="button" className="cn-retry" onClick={() => location.reload()}>
              Try now
            </button>
          )}
        </PopoverContent>
      </Popover>
    </div>
  )
}
