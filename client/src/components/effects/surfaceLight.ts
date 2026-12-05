/*
  Surface light: every solid box answers the cursor (owner's pick, 2026-12).

  - A soft light follows the pointer inside the box: Magic UI Magic Card's
    technique (a radial gradient at the pointer's x/y), done once for the
    whole site instead of wrapping each box.
  - A clickable box also gets one glass glare sweep as the pointer enters
    (React Bits Glare Hover's idea, as a CSS transition).

  A "box" is any element painted with the solid material's grain
  (var(--ui-grain), styles/nexora-ui.css). The pointer's position is written
  to --mx/--my on that box and [data-lit] switches the light on; the CSS
  lives in nexora-ui.css. Touch screens and anyone who asks for less motion
  get no glare; touch screens get no light either (there is no hover).
*/
const isBoxCache = new WeakMap<Element, boolean>()

function isBox(el: Element): boolean {
  let v = isBoxCache.get(el)
  if (v === undefined) {
    const bg = getComputedStyle(el).backgroundImage
    v = bg.includes('feTurbulence')
    isBoxCache.set(el, v)
  }
  return v
}

function findBox(start: EventTarget | null): HTMLElement | null {
  let el = start instanceof Element ? start : null
  for (let i = 0; el && i < 7; i++, el = el.parentElement) {
    if (el instanceof HTMLElement && isBox(el)) return el
  }
  return null
}

const CLICKABLE = 'a[href], button, [role="button"], label, summary'

export function startSurfaceLight(): () => void {
  if (typeof window === 'undefined') return () => {}
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
  if (!fine.matches) return () => {}
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
  let current: HTMLElement | null = null
  let frame = 0
  let last: PointerEvent | null = null

  const off = (el: HTMLElement) => {
    el.removeAttribute('data-lit')
    el.removeAttribute('data-glare')
  }
  const tick = () => {
    frame = 0
    const e = last
    if (!e) return
    const box = findBox(e.target)
    if (box !== current) {
      if (current) off(current)
      current = box
      if (box) {
        box.setAttribute('data-lit', '')
        if (!calm.matches && box.matches(CLICKABLE)) box.setAttribute('data-glare', '')
      }
    }
    if (box) {
      const r = box.getBoundingClientRect()
      box.style.setProperty('--mx', `${Math.round(e.clientX - r.left)}px`)
      box.style.setProperty('--my', `${Math.round(e.clientY - r.top)}px`)
    }
  }
  const onMove = (e: PointerEvent) => {
    last = e
    if (!frame) frame = requestAnimationFrame(tick)
  }
  const onLeave = () => {
    if (current) off(current)
    current = null
  }
  // Theme changes repaint boxes; forget what we measured.
  const mo = new MutationObserver(() => {
    if (current) off(current)
    current = null
  })
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode', 'data-palette'] })
  window.addEventListener('pointermove', onMove, { passive: true })
  document.addEventListener('pointerleave', onLeave)
  return () => {
    window.removeEventListener('pointermove', onMove)
    document.removeEventListener('pointerleave', onLeave)
    mo.disconnect()
    if (frame) cancelAnimationFrame(frame)
  }
}
