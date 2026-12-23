import { useEffect, useRef, type RefObject } from 'react'
import { useAnswered, useTopicPack } from './packs'

/**
 * Tells lesson health that this page was opened in this language, and later
 * that its end was reached. progress.ts can't: it keeps one "read" for all
 * languages, and nothing for a page left halfway.
 */
export function PageSeen({ end }: { end: RefObject<HTMLElement | null> }) {
  const t = useTopicPack()
  const answered = useAnswered()
  const send = useRef(answered)
  useEffect(() => {
    send.current = answered
  })
  const page = t?.page
  const lang = t?.pack?.lang
  const opened = useRef('')
  useEffect(() => {
    const el = end.current
    if (!page || !lang) return
    if (opened.current !== lang) send.current('page', page, false)
    opened.current = lang
    if (!el) return
    const io = new IntersectionObserver(([e]) => {
      // Before the blocks have arrived the end is on the first screen: only a reader who has moved is there.
      if (!e.isIntersecting || window.scrollY < 24) return
      io.disconnect()
      send.current('page', page, true)
    })
    io.observe(el)
    return () => io.disconnect()
  }, [end, page, lang])
  return null
}
