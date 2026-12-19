// The frames a profile picture can have (frames.tsx draws them; src/routes/social.js keeps the same list).
export const FRAMES = {
  comet: 'Comet',
  orbit: 'Orbit',
  pulse: 'Pulse',
  code: 'Code ring',
  halo: 'Halo',
  ring: 'Level ring only',
} as const
export type FrameId = keyof typeof FRAMES
export const FRAME_IDS = Object.keys(FRAMES) as FrameId[]
export const frameId = (v: string | null | undefined): FrameId => (v && v in FRAMES ? (v as FrameId) : 'comet')

