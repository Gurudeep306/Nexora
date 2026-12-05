/*
  FeatureFx: the motion layer for the one featured box on a page (owner's
  picks, 2026-12): sprinkles, meteors and a border beam (Magic UI, MIT:
  Particles via Sprinkles, Meteors, Border Beam), a light running round
  the edge (Motion Primitives Border Trail, MIT) and a gentle 3D tilt
  towards the pointer (Motion Primitives Tilt's rotation formula). Put it
  as the first child of a box that has the class `has-sprinkles` (and
  overflow hidden); the box's own content stays on top. Everything stays
  still for anyone who asks for less motion.
*/
import { useEffect, useRef, useSyncExternalStore } from 'react'
import { Meteors } from '@/components/sc/meteors'
import { BorderBeam } from '@/components/sc/border-beam'
import { BorderTrail } from '@/components/sc/border-trail'
import { Sprinkles } from './Sprinkles'

function readMode(): 'light' | 'dark' {
  return document.documentElement.getAttribute('data-mode') === 'dark' ? 'dark' : 'light'
}
function subscribeMode(cb: () => void) {
  const mo = new MutationObserver(cb)
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] })
  return () => mo.disconnect()
}

/* Motion Primitives Tilt: rotateX = -(y - 0.5) * f, rotateY = (x - 0.5) * f,
   eased back to flat on leave. Fine pointers only; never under reduced motion. */
function useTilt(ref: React.RefObject<HTMLDivElement | null>, factor: number) {
  useEffect(() => {
    const box = ref.current?.parentElement
    if (!box || !factor) return
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const st = box.style
    const base = st.getPropertyValue('transform')
    st.setProperty('transition', 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)')
    st.setProperty('transform-style', 'preserve-3d')
    const move = (e: PointerEvent) => {
      const r = box.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width
      const y = (e.clientY - r.top) / r.height
      st.setProperty('transform', `perspective(1100px) rotateX(${(-(y - 0.5) * factor).toFixed(2)}deg) rotateY(${((x - 0.5) * factor).toFixed(2)}deg)`)
    }
    const leave = () => st.setProperty('transform', base)
    box.addEventListener('pointermove', move)
    box.addEventListener('pointerleave', leave)
    return () => {
      box.removeEventListener('pointermove', move)
      box.removeEventListener('pointerleave', leave)
      leave()
    }
  }, [ref, factor])
}

export function FeatureFx({ meteors = 4, beam = false, trail = true, tilt = 3, specks = 45 }: { meteors?: number; beam?: boolean; trail?: boolean; tilt?: number; specks?: number }) {
  const mode = useSyncExternalStore(subscribeMode, readMode, () => 'light' as const)
  const ref = useRef<HTMLDivElement>(null)
  useTilt(ref, tilt)
  // Radix indigo: step 11 on dark, step 9 on light.
  const ink = mode === 'dark' ? '#9eb1ff' : '#3e63dd'
  return (
    <div ref={ref} data-sprinkles="" aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]" style={{ ['--fx-ink' as string]: ink }}>
      <Sprinkles quantity={specks} />
      {meteors > 0 && (
        <div className="motion-reduce:hidden">
          <Meteors number={meteors} minDuration={6} maxDuration={14} minDelay={0.5} maxDelay={6} />
        </div>
      )}
      {trail && (
        <div className="motion-reduce:hidden">
          <BorderTrail size={90} transition={{ repeat: Infinity, duration: 9, ease: 'linear' }} style={{ background: `linear-gradient(to left, ${ink}, transparent)` }} />
        </div>
      )}
      {beam && <BorderBeam size={140} duration={12} colorFrom={ink} colorTo="transparent" className="motion-reduce:hidden" />}
    </div>
  )
}
