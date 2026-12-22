import { useEffect, useState, type MouseEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { findPlTopic } from '@/learn/content/languages/registry'
import { isDone, useProgress } from '@/learn/progress'
import { firstUnread } from '../topicProgress'
import type { Stop } from './course'

/**
 * Where Continue goes: the first page of the stop not read yet. A stop's page
 * list is in its own download, fetched as soon as the card shows; a press that
 * comes before it waits for it, rather than starting the stop again.
 */
export function useResume(stop: Stop | undefined): { to: string; onClick?: (e: MouseEvent) => void } {
  const { items } = useProgress()
  const navigate = useNavigate()
  const [pages, setPages] = useState<{ of: string; list: readonly { id: string }[] }>()
  const id = stop?.state === 'part' ? stop.id : undefined
  useEffect(() => {
    if (!id) return
    let live = true
    findPlTopic(id)
      ?.load?.()
      .then((t) => live && setPages({ of: id, list: t.pages }))
      .catch(() => {})
    return () => {
      live = false
    }
  }, [id])
  if (!stop) return { to: '' }
  if (!id) return { to: stop.to }
  const at = (list: readonly { id: string }[]) => {
    const page = firstUnread(Object.keys(items).filter((k) => isDone(items[k])), id, list)
    return page ? `${stop.to}/${page}` : stop.to
  }
  if (pages?.of === id) return { to: at(pages.list) }
  return {
    to: stop.to,
    onClick: (e) => {
      const load = findPlTopic(id)?.load
      if (!load || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      e.preventDefault()
      load().then(
        (t) => navigate(at(t.pages)),
        () => navigate(stop.to),
      )
    },
  }
}
