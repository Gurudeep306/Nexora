/*
  One shared polite live region for the whole site (docs/redesign/02-shell.md
  §21.4): page changes and other quiet news are read by screen readers once,
  without moving focus. Pattern: GOV.UK / Deque "announce on route change"
  (a visually hidden role="status" region whose text is replaced).

    announce('Problems')                 polite (default)
    announce('Couldn't save', 'assertive')
*/

const ids = { polite: 'nx-announce-polite', assertive: 'nx-announce-assertive' } as const

function region(kind: keyof typeof ids): HTMLElement | null {
  if (typeof document === 'undefined') return null
  let el = document.getElementById(ids[kind])
  if (!el) {
    el = document.createElement('div')
    el.id = ids[kind]
    el.setAttribute('role', kind === 'polite' ? 'status' : 'alert')
    el.setAttribute('aria-live', kind)
    el.setAttribute('aria-atomic', 'true')
    // Visually hidden, still read (the sr-only recipe).
    el.style.cssText =
      'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0'
    document.body.appendChild(el)
  }
  return el
}

let timer: ReturnType<typeof setTimeout> | undefined

/** Reads `text` to screen-reader users. Repeating the same words reads them again. */
export function announce(text: string, kind: 'polite' | 'assertive' = 'polite'): void {
  const el = region(kind)
  const words = text.replace(/\s+/g, ' ').trim()
  if (!el || !words) return
  // Clear first, then set on the next tick, so the same text is announced again.
  el.textContent = ''
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => {
    el.textContent = words
  }, 60)
}
