/*
  A page loaded on demand, that draws at once when its code is already here
  (docs/ops/SPEED.md).

  React.lazy waits (shows the fallback) on its first draw even when the file
  has arrived, and React holds each fallback on screen for about 0.3 s so it
  does not flash. A page is nested: the app, the frame, the page, the page's
  own part. Four small waits made more than half a second of nothing after
  everything had been downloaded. pageLazy() draws the loaded component
  directly, and the first page of a visit is loaded whole before the app
  leaves its opening screen (firstPage).
*/
import { createElement, lazy, useState, type ComponentProps, type ComponentType, type ReactElement } from 'react'

// The same shape React.lazy takes: any component, its own props kept.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyComponent = ComponentType<any>
export type PageComponent<T extends AnyComponent> = ComponentType<ComponentProps<T>> & { load: () => Promise<unknown> }

const loading = new Set<Promise<unknown>>()

// Parts that pages started as their own files ran ({ withParent: true }) and that are still on their way.
const parts = new Set<Promise<unknown>>()
/** Longest a page waits for its part before it opens with its own loading picture. */
const PART_MS = 1500
async function partsHere(): Promise<void> {
  let late = false
  let timer = 0
  const limit = new Promise<void>((r) => {
    timer = window.setTimeout(() => {
      late = true
      r()
    }, PART_MS)
  })
  // A part may start a part of its own, so look again after each round.
  while (parts.size && !late) await Promise.race([Promise.allSettled([...parts]), limit])
  window.clearTimeout(timer)
}

/**
 * `withParent`: this is the part its page always draws, so it starts loading
 * as soon as the page's own file runs, not when the page first draws.
 */
export function pageLazy<T extends AnyComponent>(loader: () => Promise<{ default: T }>, { withParent = false } = {}): PageComponent<T> {
  let ready: AnyComponent | null = null
  let pending: Promise<{ default: T }> | null = null
  const load = () => {
    if (pending) return pending
    const p = loader().then(
      async (m) => {
        // A page is ready when the part it always draws is: opening it in two steps would
        // show React's fallback in between, held for about 0.3 s after everything arrived.
        if (!withParent && parts.size) await partsHere()
        ready = m.default
        return m
      },
      (e: unknown) => {
        pending = null // offline for a moment: the next try asks again
        throw e
      },
    )
    pending = p
    loading.add(p)
    const done = () => void loading.delete(p)
    p.then(done, done)
    return p
  }
  const Later = lazy(load) as AnyComponent
  function Page(props: ComponentProps<T>) {
    // Chosen once: swapping the type later would throw the page's state away.
    const [Now] = useState(() => ready ?? Later)
    return createElement(Now, props)
  }
  if (withParent) {
    const part = load()
    parts.add(part)
    const done = () => void parts.delete(part)
    part.then(done, done)
  }
  return Object.assign(Page, { load }) as PageComponent<T>
}

/** Every pageLazy part inside these route elements, started. */
export function loadElement(node: unknown): void {
  if (Array.isArray(node)) return node.forEach(loadElement)
  if (!node || typeof node !== 'object' || !('type' in node)) return
  const { type, props } = node as ReactElement<{ children?: unknown }>
  const load = typeof type === 'function' ? (type as Partial<PageComponent<AnyComponent>>).load : undefined
  if (load) void load().catch(() => {})
  loadElement(props?.children)
}

/** Resolves once nothing started here is still loading, or after `most` ms (a slow connection shows its progress instead). */
export async function partsLoaded(most = 4000): Promise<void> {
  let late = false
  const limit = new Promise<void>((r) =>
    setTimeout(() => {
      late = true
      r()
    }, most),
  )
  while (loading.size && !late) await Promise.race([Promise.allSettled([...loading]), limit])
}
