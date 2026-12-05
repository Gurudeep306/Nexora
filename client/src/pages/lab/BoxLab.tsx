/* Temporary sample (not linked, not shipped): Paper Shaders (Apache 2.0)
   generated textures, restyled light, inside real boxes. */
import { FlutedGlass, GrainGradient, PaperTexture, Voronoi, Water, NeuroNoise } from '@paper-design/shaders-react'
import type { ReactNode } from 'react'

const fill = { position: 'absolute', inset: 0, width: '100%', height: '100%' } as const

function Box({ n, label, children }: { n: number; label: string; children: ReactNode }) {
  return (
    <div className="relative h-[220px] overflow-hidden rounded-2xl bg-white ui-solid">
      {children}
      <div className="relative z-[1] flex h-full flex-col p-5">
        <span className="text-[12px] text-slate-500">{n} · {label}</span>
        <h3 className="mt-1 text-[17px] font-semibold text-slate-900">Answer the GATE question of the day</h3>
        <p className="mt-1 text-[13px] text-slate-600">Resets in 9 h 40 m.</p>
        <span className="mt-auto w-fit rounded-md bg-[#3e63dd] px-3 py-1.5 text-[12.5px] font-medium text-white">Start</span>
      </div>
    </div>
  )
}

export default function BoxLab() {
  return (
    <div className="mx-auto max-w-[1200px] px-6 py-8">
      <h1 className="text-2xl font-semibold text-text-primary">Light box textures · Paper Shaders</h1>
      <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
        <Box n={1} label="Crystals (Voronoi)">
          <Voronoi style={fill} speed={0} colors={['#ffffff', '#f6f8ff', '#eef2ff']} colorGap="#d9e0f5" colorGlow="#ffffff" stepsPerColor={2} distortion={0.3} gap={0.02} glow={0.6} scale={0.6} />
        </Box>
        <Box n={2} label="Frosted glass (Fluted Glass)">
          <FlutedGlass style={fill} speed={0} colorBack="#f7f9ff" colorShadow="#dfe5f7" colorHighlight="#ffffff" shadows={0.3} size={0.25} angle={20} distortion={0.4} blur={0.5} />
        </Box>
        <Box n={3} label="Snow paper (Paper Texture)">
          <PaperTexture style={fill} speed={0} colorBack="#f5f7fc" colorPaper="#ffffff" colorShadow="#dfe4f1" roughness={0.5} fiber={0.4} folds={0.5} />
        </Box>
        <Box n={4} label="Ice water (Water)">
          <Water style={fill} speed={0} colorBack="#f6f8ff" colorHighlight="#ffffff" highlights={0.5} caustic={0.4} waves={0.3} size={0.6} />
        </Box>
        <Box n={5} label="Frost grain (Grain Gradient)">
          <GrainGradient style={fill} speed={0} colorBack="#ffffff" colors={['#e3e9ff', '#f3f5ff', '#ffffff']} softness={0.7} intensity={0.3} noise={0.35} shape="corners" />
        </Box>
        <Box n={6} label="Frost veins (Neuro Noise)">
          <NeuroNoise style={fill} speed={0} colorBack="#ffffff" colorMid="#eef2ff" colorFront="#dbe3fb" brightness={0.1} contrast={0.3} />
        </Box>
      </div>
    </div>
  )
}
