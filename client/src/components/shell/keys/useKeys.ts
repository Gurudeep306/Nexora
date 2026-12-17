/*
  The shell's key handler (docs/redesign/02-shell.md §7): one tinykeys
  listener (MIT, sequences with a 1000ms window) for the keymap's own
  bindings. Single keys never fire while typing and stop when single-letter
  shortcuts are off; in a test only exam keys work. Keys are matched by
  `key`, so other keyboard layouts work, and browser keys are never taken.
*/
import { useEffect, useRef } from 'react'
import { tinykeys } from 'tinykeys'
import { activeBindings, isTyping } from './keymap'

export type KeyHandlers = Partial<Record<string, (e: KeyboardEvent) => void>>

export function useKeys(handlers: KeyHandlers, opts: { singleKeys: boolean; exam: boolean; staff: boolean }) {
  // Handlers change every render; the listener reads the latest through a ref.
  const latest = useRef(handlers)
  useEffect(() => {
    latest.current = handlers
  })
  const { singleKeys, exam, staff } = opts
  useEffect(() => {
    const map: Record<string, (e: KeyboardEvent) => void> = {}
    for (const b of activeBindings({ singleKeys, exam, staff })) {
      if (b.owner !== 'shell') continue
      for (const k of b.keys) {
        map[k] = (e) => {
          const run = latest.current[b.id]
          if (!run || e.defaultPrevented) return
          if (b.single && isTyping(e.target)) return
          e.preventDefault()
          run(e)
        }
      }
    }
    return tinykeys(window, map)
  }, [singleKeys, exam, staff])
}
