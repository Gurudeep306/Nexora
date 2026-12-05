/* Appearance → Box material: the surface of every box and how strong its
   texture is, chosen separately for dark and light (theme/material.ts). Until
   someone chooses, they follow the site default set in Admin; when the admin
   enforces it, the choice is shown but locked. */
import { useEffect, useState } from 'react'
import { MaterialPicker, strengthText } from './MaterialPicker'
import { Slider } from '@/components/sc/slider'
import { MAX_STRENGTH, MIN_STRENGTH, onMaterialChange, readMaterial, readOwnMaterial, readSiteMaterial, resetMaterial, saveMaterial, type MaterialChoice as Choice } from '@/theme/material'

export function MaterialChoice() {
  const [choice, setChoice] = useState<Choice>(readMaterial)
  const [own, setOwn] = useState(() => readOwnMaterial() !== null)
  const [locked, setLocked] = useState(() => readSiteMaterial().enforce)
  useEffect(
    () =>
      onMaterialChange(() => {
        setChoice(readMaterial())
        setOwn(readOwnMaterial() !== null)
        setLocked(readSiteMaterial().enforce)
      }),
    [],
  )
  return (
    <section aria-labelledby="tc-material-heading" className="mb-8">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id="tc-material-heading" className="text-[15px] font-semibold text-text-primary">
            Box material
          </h2>
          <p className="mt-1 text-[13px] text-text-secondary">
            {locked ? 'Set for everyone by the site. ' : ''}The surface of every box and how strong it shows. Choose for dark and light on their own.
          </p>
        </div>
        {own && !locked && (
          <button type="button" onClick={resetMaterial} className="rounded-md px-2 py-1 text-[12.5px] text-text-secondary hover:bg-bg-surface-2 hover:text-text-primary">
            Use the site default
          </button>
        )}
      </div>
      <div className="mt-4">
        <MaterialPicker idPrefix="tc-mat" value={choice} disabled={locked} onChange={(next) => { setChoice(next); saveMaterial(next) }} />
      </div>
    </section>
  )
}

/** The top-bar theme menu's bar: texture strength for the mode on screen. */
export function QuickStrength({ mode }: { mode: 'light' | 'dark' }) {
  const [choice, setChoice] = useState<Choice>(readMaterial)
  const [locked, setLocked] = useState(() => readSiteMaterial().enforce)
  useEffect(
    () =>
      onMaterialChange(() => {
        setChoice(readMaterial())
        setLocked(readSiteMaterial().enforce)
      }),
    [],
  )
  const key = mode === 'dark' ? 'darkStrength' : 'lightStrength'
  const s = choice[key]
  return (
    <div className="lp-accents">
      <div className="flex items-baseline justify-between">
        <p id="lp-strength" className="lp-kicker m-0">
          Box texture
        </p>
        <span className="text-[12px] tabular-nums text-text-secondary">{strengthText(s)}</span>
      </div>
      <Slider
        aria-labelledby="lp-strength"
        className="mt-2.5"
        min={MIN_STRENGTH}
        max={MAX_STRENGTH}
        step={0.1}
        value={[s]}
        disabled={locked}
        onValueChange={(v) => {
          const n = Array.isArray(v) ? v[0] : v
          if (typeof n !== 'number') return
          const next = { ...choice, [key]: Math.round(n * 10) / 10 }
          setChoice(next)
          saveMaterial(next)
        }}
      />
    </div>
  )
}
