/*
  The illustrated empty state (lane P-B; docs/redesign/polish/research/progress.md):
  a small drawing, a title, one sentence, a primary first step and up to two
  more. Anatomy from Primer's Blankslate (MIT); the drawings are made here in
  code from the site's own surfaces and the link colour, so they follow light
  and dark and every tone. They are still and hidden from screen readers.

    <Illustrated scene="saved" title="Nothing saved yet" text="…"
      steps={[{ label: 'Browse problems', to: '/problems' }, …]} />
*/
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/sc/button'
import './illustrated.css'

export type Scene = 'saved' | 'chart' | 'badge' | 'code' | 'people' | 'live'

/* Each scene: a soft ground, two or three solid cards, one accent shape. */
function Drawing({ scene }: { scene: Scene }) {
  return (
    <svg className="ilx-svg" viewBox="0 0 200 128" width="200" height="128" aria-hidden="true" focusable="false">
      <ellipse cx="100" cy="116" rx="78" ry="8" className="ilx-ground" />
      {scene === 'saved' && (
        <>
          <rect x="44" y="30" width="96" height="70" rx="10" className="ilx-card ilx-back" transform="rotate(-6 92 65)" />
          <rect x="58" y="22" width="96" height="78" rx="10" className="ilx-card" />
          <rect x="70" y="38" width="52" height="7" rx="3.5" className="ilx-line" />
          <rect x="70" y="52" width="70" height="5" rx="2.5" className="ilx-line ilx-soft" />
          <rect x="70" y="63" width="60" height="5" rx="2.5" className="ilx-line ilx-soft" />
          <rect x="70" y="74" width="44" height="5" rx="2.5" className="ilx-line ilx-soft" />
          <path d="M132 22 h14 v30 l-7 -6 l-7 6 z" className="ilx-accent" />
        </>
      )}
      {scene === 'chart' && (
        <>
          <rect x="40" y="20" width="120" height="84" rx="10" className="ilx-card" />
          <rect x="54" y="34" width="44" height="6" rx="3" className="ilx-line" />
          <rect x="58" y="74" width="12" height="18" rx="3" className="ilx-line ilx-soft" />
          <rect x="78" y="64" width="12" height="28" rx="3" className="ilx-line ilx-soft" />
          <rect x="98" y="70" width="12" height="22" rx="3" className="ilx-line ilx-soft" />
          <rect x="118" y="52" width="12" height="40" rx="3" className="ilx-accent" />
          <path d="M56 60 L84 52 L104 56 L136 40" className="ilx-stroke" />
          <circle cx="136" cy="40" r="4" className="ilx-accent" />
        </>
      )}
      {scene === 'badge' && (
        <>
          <path d="M84 70 L76 104 L90 96 L98 108 L104 72 Z" className="ilx-card ilx-back" />
          <path d="M116 70 L124 104 L110 96 L102 108 L96 72 Z" className="ilx-card ilx-back" />
          <circle cx="100" cy="56" r="34" className="ilx-card" />
          <circle cx="100" cy="56" r="24" className="ilx-ring" />
          <path d="M100 42 l4.2 8.6 9.4 1.4 -6.8 6.6 1.6 9.4 -8.4 -4.4 -8.4 4.4 1.6 -9.4 -6.8 -6.6 9.4 -1.4 z" className="ilx-accent" />
        </>
      )}
      {scene === 'code' && (
        <>
          <rect x="36" y="22" width="128" height="82" rx="10" className="ilx-card" />
          <circle cx="50" cy="34" r="3" className="ilx-line ilx-soft" />
          <circle cx="60" cy="34" r="3" className="ilx-line ilx-soft" />
          <circle cx="70" cy="34" r="3" className="ilx-line ilx-soft" />
          <rect x="50" y="50" width="40" height="6" rx="3" className="ilx-accent" />
          <rect x="62" y="62" width="64" height="6" rx="3" className="ilx-line ilx-soft" />
          <rect x="62" y="74" width="48" height="6" rx="3" className="ilx-line ilx-soft" />
          <rect x="50" y="86" width="28" height="6" rx="3" className="ilx-line" />
        </>
      )}
      {scene === 'people' && (
        <>
          <rect x="34" y="40" width="64" height="64" rx="12" className="ilx-card ilx-back" />
          <rect x="102" y="28" width="64" height="76" rx="12" className="ilx-card" />
          <circle cx="66" cy="62" r="12" className="ilx-line ilx-soft" />
          <rect x="50" y="82" width="32" height="6" rx="3" className="ilx-line ilx-soft" />
          <circle cx="134" cy="54" r="14" className="ilx-accent" />
          <rect x="116" y="78" width="36" height="6" rx="3" className="ilx-line" />
          <rect x="122" y="90" width="24" height="5" rx="2.5" className="ilx-line ilx-soft" />
        </>
      )}
      {scene === 'live' && (
        <>
          <rect x="30" y="24" width="140" height="80" rx="10" className="ilx-card" />
          <rect x="40" y="34" width="58" height="40" rx="6" className="ilx-line ilx-soft" />
          <rect x="102" y="34" width="58" height="40" rx="6" className="ilx-line ilx-soft" />
          <circle cx="69" cy="54" r="8" className="ilx-card" />
          <circle cx="131" cy="54" r="8" className="ilx-card" />
          <rect x="74" y="84" width="52" height="10" rx="5" className="ilx-accent" />
        </>
      )}
    </svg>
  )
}

export interface Step {
  label: string
  to: string
}

/** `quiet`: the page's header already holds its one primary button, so every step here is secondary. */
export function Illustrated({ scene, title, text, steps = [], children, as: H = 'h2', quiet = false }: { scene: Scene; title: string; text?: ReactNode; steps?: Step[]; children?: ReactNode; as?: 'h1' | 'h2' | 'h3'; quiet?: boolean }) {
  const [first, ...more] = steps
  return (
    <div className="ilx">
      <Drawing scene={scene} />
      <H className="ilx-title">{title}</H>
      {text && <p className="ilx-text">{text}</p>}
      {(first || children) && (
        <div className="ilx-steps">
          {first && (
            <Button variant={quiet ? 'secondary' : undefined} render={<Link to={first.to} />}>
              {first.label}
            </Button>
          )}
          {more.slice(0, 2).map((s) => (
            <Button key={s.to} variant="outline" render={<Link to={s.to} />}>
              {s.label}
            </Button>
          ))}
          {children}
        </div>
      )}
    </div>
  )
}
