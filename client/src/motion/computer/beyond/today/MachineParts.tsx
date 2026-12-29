/* The five machines, opened, each with its parts to tap (docs/gate/coa/BEYOND.md, 18-05). */
import { useState } from 'react'
import { Pick } from '../kit/Controls.tsx'
import { PhotoParts } from '../photo/PhotoParts.tsx'
import { MACHINE_PHOTOS } from './machines.ts'

const IDS = Object.keys(MACHINE_PHOTOS) as (keyof typeof MACHINE_PHOTOS)[]
export default function MachineParts() {
  const [id, setId] = useState<(typeof IDS)[number]>('watch')
  return (
    <div className="lx">
      <div className="lx-asks"><Pick label="Open" value={id} onPick={setId} options={IDS.map((i) => [i, i === 'super' ? 'supercomputer' : i] as const)} /></div>
      <PhotoParts key={id} photo={MACHINE_PHOTOS[id]} />
    </div>
  )
}
