import { useContext, useLayoutEffect } from 'react'
import { InPage } from '@/lib/inPage'
import { startWait, type WaitKind } from '@/lib/pageWait'

/** Tells the top line (and, for 'page', the loading screen) that this part of the page waits for its first data. */
export function useWait(on: boolean, kind: WaitKind = 'part', label?: string): void {
  const inPage = useContext(InPage)
  // Before the browser paints, so moving from "opening" to "loading" is one unbroken screen.
  useLayoutEffect(() => (on && inPage ? startWait(kind, label) : undefined), [on, inPage, kind, label])
}
