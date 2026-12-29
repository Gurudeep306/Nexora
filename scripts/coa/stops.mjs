// The stops of the laptop zoom as JSON, for the models: node --experimental-strip-types scripts/coa/stops.mjs out.json
import { writeFileSync } from 'node:fs'
const { SCENES } = await import(new URL('../../client/src/motion/computer/beyond/kit/scenes.ts', import.meta.url).href)
const zoom = (f) => import(new URL(`../../client/src/motion/computer/beyond/zoom/${f}.ts`, import.meta.url).href)
const { STOPS, cellAt } = await zoom('stops')
const { REST, LIES, STEPS, TURNS, TURNABLE, FOV } = await zoom('camera')
writeFileSync(process.argv[2], JSON.stringify({ stops: STOPS, scenes: SCENES, camera: { REST, LIES, STEPS, TURNS, TURNABLE, FOV }, cells: Array.from({ length: 64 }, (_, i) => cellAt(i)) }))
