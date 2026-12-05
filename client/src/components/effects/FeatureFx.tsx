/*
  FeatureFx: the motion layer for the one featured box on a page (owner's
  picks, 2026-12): sprinkles, meteors and a border beam (Magic UI, MIT:
  Particles via Sprinkles, Meteors, Border Beam), a light running round
  the edge (Motion Primitives Border Trail, MIT). Boxes never move with
  the pointer (owner's choice, 2026-12). Put it
  as the first child of a box that has the class `has-sprinkles` (and
  overflow hidden); the box's own content stays on top. Everything stays
  still for anyone who asks for less motion.
*/
import { useSyncExternalStore } from 'react'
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

export function FeatureFx({ meteors = 4, beam = false, trail = true, specks = 45 }: { meteors?: number; beam?: boolean; trail?: boolean; specks?: number }) {
  const mode = useSyncExternalStore(subscribeMode, readMode, () => 'light' as const)
  // Radix indigo: step 11 on dark, step 9 on light.
  const ink = mode === 'dark' ? '#9eb1ff' : '#3e63dd'
  return (
    <div data-sprinkles="" aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]" style={{ ['--fx-ink' as string]: ink }}>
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
