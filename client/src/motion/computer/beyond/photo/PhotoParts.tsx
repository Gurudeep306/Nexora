/*
  One picture of a real thing, and what its parts are for (docs/gate/coa/BEYOND.md). The pictures are our own models
  (scripts/coa/parts/). Tap a point or a name: the picture keeps its light there, and the words stand below.
*/
import { useState } from 'react'
import { PHOTOS, type Photo } from './photos.ts'
import './photo.css'

export function PhotoParts({ photo }: { photo: Photo }) {
  const [picked, setPicked] = useState<number | null>(null)
  const p = picked === null ? null : photo.parts[picked]
  return (
    <section className="ph" aria-label={photo.title}>
      <div className="ph-stage" onClick={(e) => e.target === e.currentTarget && setPicked(null)}>
        <img src={photo.src} width={photo.size[0]} height={photo.size[1]} alt={photo.alt} />
        {/* ink-allow gradient: darkens a photo around the part that is named */ p && <span className="ph-dim" style={{ background: `radial-gradient(circle ${p.r ?? 13}cqw at ${p.x}% ${p.y}%, transparent 60%, rgb(5 7 11 / .62))` }} />}
        {photo.parts.map((q, i) => (
          <button key={q.name} type="button" className="ph-point" style={{ left: `${q.x}%`, top: `${q.y}%` }} aria-pressed={picked === i} onClick={() => setPicked(picked === i ? null : i)}>
            <i aria-hidden="true" /><span data-side={q.side ?? 'right'}>{q.name}</span>
          </button>
        ))}
      </div>
      <p className="ph-says" aria-live="polite">{p ? <><b>{p.name}.</b> {p.says}</> : photo.says}</p>
    </section>
  )
}

export const RelayParts = () => <PhotoParts photo={PHOTOS.relay} />
export const ThreeSwitches = () => <PhotoParts photo={PHOTOS.switches} />
export const CardParts = () => <PhotoParts photo={PHOTOS.card} />
export const StackParts = () => <PhotoParts photo={PHOTOS.stack} />
export const NandParts = () => <PhotoParts photo={PHOTOS.nand} />
export const ModuleParts = () => <PhotoParts photo={PHOTOS.module} />
