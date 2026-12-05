/*
  The page background: one React Bits background, fixed behind the page,
  chosen per mode (theme/backdrop.ts). Each one is loaded only when chosen,
  drawn at reduced resolution, and turned off on reading and solving pages
  and for anyone who asks for less motion.
*/
import { lazy, Suspense, useEffect, useState, useSyncExternalStore } from 'react'
import { useLocation } from 'react-router-dom'
import { isReaderRoute } from '@/components/reader/panels'
import { readBackdrop, type BackdropChoice } from '@/theme/backdrop'

const PixelSnow = lazy(() => import('@/components/backgrounds/PixelSnow'))
const Galaxy = lazy(() => import('@/components/backgrounds/Galaxy'))
const DarkVeil = lazy(() => import('@/components/backgrounds/DarkVeil'))
const Threads = lazy(() => import('@/components/backgrounds/Threads'))
const Dither = lazy(() => import('@/components/backgrounds/Dither'))
const Grainient = lazy(() => import('@/components/backgrounds/Grainient'))
const Waves = lazy(() => import('@/components/backgrounds/Waves'))
const Iridescence = lazy(() => import('@/components/backgrounds/Iridescence'))
const DotGrid = lazy(() => import('@/components/backgrounds/DotGrid'))

function readMode(): 'light' | 'dark' {
  return document.documentElement.getAttribute('data-mode') === 'dark' ? 'dark' : 'light'
}
function subscribeMode(cb: () => void) {
  const mo = new MutationObserver(cb)
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] })
  return () => mo.disconnect()
}

// Theme colours: Radix indigo (accent 9 / 11) and the page's own neutrals.
const DPR = 0.75
function render(id: string) {
  switch (id) {
    case 'snow':
      return <PixelSnow color="#c7d2fe" variant="snowflake" density={0.35} speed={0.6} brightness={0.9} dpr={DPR} />
    case 'galaxy':
      return <Galaxy density={0.7} glowIntensity={0.18} saturation={0.25} hueShift={225} starSpeed={0.3} speed={0.6} mouseInteraction={false} mouseRepulsion={false} transparent dpr={DPR} />
    case 'veil':
      return <DarkVeil color="#6e83ff" speed={0.35} brightness={0.55} dpr={DPR} />
    case 'threads':
      return <Threads color="#9eb1ff" amplitude={0.8} distance={0.2} enableMouseInteraction={false} />
    case 'dither':
      return <Dither waveColor={[0.22, 0.27, 0.55]} colorNum={3} pixelSize={2} waveSpeed={0.02} waveAmplitude={0.2} enableMouseInteraction={false} dpr={DPR} />
    case 'grainient':
      return <Grainient colors={['#e0e7ff', '#f4f6ff', '#dbeafe', '#ede9fe']} speed={0.4} dpr={DPR} />
    case 'threads-light':
      return <Threads color="#3e63dd" amplitude={0.8} distance={0.2} enableMouseInteraction={false} />
    case 'waves':
      return <Waves lineColor="rgba(62, 99, 221, 0.22)" backgroundColor="transparent" speed={0.4} dpr={DPR} />
    case 'iridescence':
      return <Iridescence color={[0.86, 0.89, 1]} saturation={0.15} hueShift={0} speed={0.3} mouseReact={false} />
    case 'dots':
      return <DotGrid baseColor="#cfd6ea" activeColor="#3e63dd" dotSize={3} gap={22} dpr={DPR} />
  }
  return null
}

export function Backdrop() {
  const mode = useSyncExternalStore(subscribeMode, readMode, () => 'light' as const)
  const [choice, setChoice] = useState<BackdropChoice>(readBackdrop)
  const [calm, setCalm] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const { pathname } = useLocation()
  useEffect(() => {
    const on = (e: Event) => setChoice((e as CustomEvent<BackdropChoice>).detail)
    window.addEventListener('nx:backdrop', on)
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onMq = () => setCalm(mq.matches)
    mq.addEventListener('change', onMq)
    return () => {
      window.removeEventListener('nx:backdrop', on)
      mq.removeEventListener('change', onMq)
    }
  }, [])
  const id = choice[mode]
  if (calm || id === 'none' || pathname.startsWith('/solve') || isReaderRoute(pathname)) return null
  return (
    <div aria-hidden="true" className="nx-backdrop pointer-events-none fixed inset-0 z-0" data-backdrop={id}>
      <Suspense fallback={null}>{render(id)}</Suspense>
    </div>
  )
}
