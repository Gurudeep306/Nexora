import { useEffect, useState } from 'react'
import { disablePush, enablePush, pushState, type PushState } from '@/lib/push'

/** This device's notification state, and a way to change it. */
export function usePush() {
  const [push, setPush] = useState<PushState | null>(null)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    void pushState().then(setPush)
  }, [])
  const toggle = async () => {
    setBusy(true)
    try {
      setPush(push === 'on' ? await disablePush() : await enablePush())
    } catch {
      /* the state stays as it was */
    } finally {
      setBusy(false)
    }
  }
  return { push, busy, toggle }
}

