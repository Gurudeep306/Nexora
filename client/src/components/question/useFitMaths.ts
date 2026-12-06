import { useLayoutEffect, type RefObject } from 'react'

const MATHS = '.md-math, .nm'
/** Smallest scale before a formula is left to overflow (it stays readable). */
const MIN_SCALE = 0.6

/**
 * Inline maths that cannot wrap (one long overlined group, say) and is wider
 * than its box is scaled down to fit, instead of pushing the card past a phone
 * screen. Runs when the box is drawn, changes size, or its content changes —
 * never on every render (a lesson re-renders while it scrolls), and it reads
 * every width before writing any, so the page is laid out once, not per formula.
 */
export function useFitMaths(root: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const el = root.current
    if (!el || typeof ResizeObserver === 'undefined') return
    let raf = 0
    let lastBox = -1
    const fit = () => {
      raf = 0
      const maths = [...el.querySelectorAll<HTMLElement>(MATHS)]
      if (!maths.length) return
      for (const m of maths) m.style.fontSize = ''
      const box = el.getBoundingClientRect().width
      lastBox = box
      const widths = maths.map((m) => m.getBoundingClientRect().width)
      maths.forEach((m, i) => {
        if (box > 0 && widths[i]! > box) m.style.fontSize = `${Math.max(MIN_SCALE, Math.floor((box / widths[i]!) * 100) / 100)}em`
      })
    }
    const later = () => {
      if (!raf) raf = requestAnimationFrame(fit)
    }
    fit()
    const ro = new ResizeObserver(([e]) => {
      if (e && Math.abs(e.contentRect.width - lastBox) < 0.5) return
      later()
    })
    ro.observe(el)
    const mo = new MutationObserver(later)
    mo.observe(el, { childList: true, subtree: true, characterData: true })
    return () => {
      ro.disconnect()
      mo.disconnect()
      if (raf) cancelAnimationFrame(raf)
    }
  }, [root])
}
