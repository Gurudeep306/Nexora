/*
  What needs someone now, for the console's bell, the sidebar counts and the
  Dashboard's first card (GET /api/admin/attention). Asked for once a minute,
  only while the tab is in view.
*/
import { useCallback, useEffect, useState } from 'react'
import { api } from '@/lib/api'
import { attentionItems, type Attention } from './attentionRules'

export type { Attention, AttentionItem } from './attentionRules'
export { attentionItems }

const EVERY = 60_000

export function useAttention(): { data: Attention | null; refresh: () => void } {
  const [data, setData] = useState<Attention | null>(null)
  const refresh = useCallback(() => {
    // A failed check keeps the last answer: the sections themselves report errors.
    api.get<Attention>('/api/admin/attention').then(setData, () => {})
  }, [])
  useEffect(() => {
    refresh()
    let last = Date.now()
    const tick = () => {
      if (document.hidden || Date.now() - last < EVERY - 1000) return
      last = Date.now()
      refresh()
    }
    const t = window.setInterval(tick, EVERY)
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearInterval(t)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [refresh])
  return { data, refresh }
}
