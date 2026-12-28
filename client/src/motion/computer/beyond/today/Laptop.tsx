/* The rendered laptop with a live page on its screen and keys that can be pressed. */
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { GLASS, keyFace, LETTERS, NEAR, PAGE, PIC } from './laptopGlass.ts'
import './today.css'

export function Laptop({ children, pressed = null, onKey, alt }: { /** What is on the screen; nothing: the desktop of the picture. */ children?: ReactNode; pressed?: string | null; onKey?: (letter: string) => void; alt: string }) {
  const box = useRef<HTMLDivElement>(null)
  const [k, setK] = useState(0)
  useLayoutEffect(() => {
    const el = box.current!
    const fit = () => setK(el.clientWidth / NEAR[2])
    fit()
    const o = new ResizeObserver(fit)
    o.observe(el)
    return () => o.disconnect()
  }, [])
  const at = (l: string) => keyFace(l)!.map((p) => p.join()).join(' ')
  return (
    <div className="tl" ref={box} data-zoom-skip>
      <div className="tl-real" style={{ transform: `scale(${k}) translate(${-NEAR[0]}px, ${-NEAR[1]}px)` }}>
        <img src={PIC.src} width={PIC.w} height={PIC.h} alt={alt} />
        {children && <div className="tl-page" style={{ width: PAGE.w, height: PAGE.h, transform: GLASS }}>{children}</div>}
        <svg viewBox={`0 0 ${PIC.w} ${PIC.h}`} width={PIC.w} height={PIC.h} aria-hidden="true">
          {pressed && keyFace(pressed) && <polygon className="tl-down" points={at(pressed)} />}
          {onKey && [...LETTERS].map((l) => <polygon key={l} className="tl-key" points={at(l)} onClick={() => onKey(l)} />)}
        </svg>
      </div>
    </div>
  )
}
