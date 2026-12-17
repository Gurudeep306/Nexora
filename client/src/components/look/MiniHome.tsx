/*
  A true miniature of Home for the Appearance mode cards (docs/redesign/06 E6).
  It draws the home page's header, the Continue card and two Today rows with
  the real Ink tokens of one mode, whatever mode the page is in: the mode's
  colours come from the one colour table (theme/ink.ts) as inline custom
  properties, so the card can never drift from the site. It is laid out at
  full size (MINI_W wide) and scaled to its box, like a screenshot, and is
  inert and hidden from assistive technology: the card's label names it.
*/
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { INK, INK_DERIVED, INK_VAR, type InkColours, type InkMode } from '@/theme/ink'

const MINI_W = 720

/** The mode's tokens as inline custom properties. */
function modeVars(mode: InkMode): CSSProperties {
  const out: Record<string, string> = { colorScheme: mode }
  for (const k of Object.keys(INK_VAR) as (keyof InkColours)[]) out[INK_VAR[k]] = INK[mode][k]
  Object.assign(out, INK_DERIVED[mode])
  return out as CSSProperties
}

export function MiniHome({ mode }: { mode: InkMode }) {
  const box = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.25)
  const [today] = useState(() => new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }))
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const fit = () => setScale(el.clientWidth / MINI_W || 0.25)
    fit()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div ref={box} className="mini-home" data-mini-mode={mode} style={modeVars(mode)} aria-hidden="true" inert>
      <div className="mini-home-page" style={{ inlineSize: MINI_W, transform: `scale(${scale})` }}>
        <div className="mini-home-side">
          <span className="mini-home-mark" />
          {[70, 55, 62, 48, 58].map((w, i) => (
            <span key={i} className="mini-home-nav" data-here={i === 0 || undefined} style={{ inlineSize: `${w}%` }} />
          ))}
        </div>
        <div className="mini-home-main">
          <p className="mini-home-h1">Good evening</p>
          <p className="mini-home-date">{today}</p>
          <div className="mini-home-card">
            <p className="mini-home-crumb">Operating Systems › Process states</p>
            <p className="mini-home-read">What the kernel saves when it switches processes.</p>
            <div className="mini-home-line">
              <span className="mini-home-rule">
                <span className="mini-home-fill" />
                <span className="mini-home-stop" />
              </span>
              <span className="mini-home-btn">Continue</span>
            </div>
          </div>
          <p className="mini-home-h2">Today</p>
          <p className="mini-home-row">
            <span>Review queue</span>
            <span className="mini-home-fact">Due today</span>
          </p>
          <p className="mini-home-row">
            <span>Question of the day · Computer networks</span>
            <span className="mini-home-fact">New</span>
          </p>
        </div>
      </div>
    </div>
  )
}
