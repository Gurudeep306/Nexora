/*
  Live Labs the reader can embed with :::lab{lab="…"}. Each is lazily
  loaded, so a lesson pays for a lab only when it shows one. Keep the names
  in step with LABS in scripts/build-gate-notes.js.
*/
import { lazy } from 'react'

export const LABS = {
  'gate-bench': lazy(() => import('./GateBench')),
  'kmap-solver': lazy(() => import('./KmapSolver')),
  'comb-workbench': lazy(() => import('./CombWorkbench')),
  'adder-race': lazy(() => import('./AdderRace')),
  'flipflop-scope': lazy(() => import('./FlipflopScope')),
  'counter-fsm': lazy(() => import('./CounterFsm')),
  'converter-bench': lazy(() => import('./ConverterBench')),
  // Discrete Mathematics
  'truth-table': lazy(() => import('./TruthTable')),
  'quantifier-lab': lazy(() => import('./QuantifierLab')),
  // Operating Systems
  'scheduler-lab': lazy(() => import('./SchedulerLab')),
  // Computer Organisation, how computers evolved
  'carry-wheels': lazy(() => import('@/motion/computer/beyond/wheels/CarryWheels')),
  'core-plane': lazy(() => import('@/motion/computer/beyond/cores/CorePlane')),
  'first-program': lazy(() => import('@/motion/computer/beyond/baby/FirstProgram')),
  'relay-parts': lazy(() => import('@/motion/computer/beyond/photo/PhotoParts').then((m) => ({ default: m.RelayParts }))),
  'three-switches': lazy(() => import('@/motion/computer/beyond/photo/PhotoParts').then((m) => ({ default: m.ThreeSwitches }))),
  'core-wide': lazy(() => import('@/motion/computer/beyond/cpu/CoreAtWork').then((m) => ({ default: m.CoreWide }))),
  'core-window': lazy(() => import('@/motion/computer/beyond/cpu/CoreAtWork').then((m) => ({ default: m.CoreWindow }))),
  'beat-the-predictor': lazy(() => import('@/motion/computer/beyond/cpu/BeatPredictor')),
  'photo-lanes': lazy(() => import('@/motion/computer/beyond/cpu/PhotoLanes')),
  'shared-line': lazy(() => import('@/motion/computer/beyond/cpu/SharedLine')),
  'who-works': lazy(() => import('@/motion/computer/beyond/cpu/WhoWorks')),
  'one-triangle': lazy(() => import('@/motion/computer/beyond/gpu/OneTriangle')),
  'cup-stages': lazy(() => import('@/motion/computer/beyond/gpu/CupLab')),
  'gpu-pool': lazy(() => import('@/motion/computer/beyond/gpu/PoolLab')),
  'warp-turns': lazy(() => import('@/motion/computer/beyond/gpu/WarpLab')),
  'lanes-if': lazy(() => import('@/motion/computer/beyond/gpu/IfLab')),
  'shape-grid': lazy(() => import('@/motion/computer/beyond/gpu/ShapeLab')),
  'who-computes': lazy(() => import('@/motion/computer/beyond/gpu/ChooseLab')),
  'card-parts': lazy(() => import('@/motion/computer/beyond/photo/PhotoParts').then((m) => ({ default: m.CardParts }))),
  'open-rows': lazy(() => import('@/motion/computer/beyond/mem/RowsLab')),
  'line-walk': lazy(() => import('@/motion/computer/beyond/mem/WalkLab')),
  'one-read': lazy(() => import('@/motion/computer/beyond/mem/OneReadLab')),
  'wear-out': lazy(() => import('@/motion/computer/beyond/mem/WearLab')),
  'tower-parts': lazy(() => import('@/motion/computer/beyond/photo/PhotoParts').then((m) => ({ default: m.StackParts }))),
  'nand-parts': lazy(() => import('@/motion/computer/beyond/photo/PhotoParts').then((m) => ({ default: m.NandParts }))),
  'gate-shapes': lazy(() => import('@/motion/computer/beyond/fab/GateLab')),
  'print-layers': lazy(() => import('@/motion/computer/beyond/fab/PrintLab')),
  'wafer-yield': lazy(() => import('@/motion/computer/beyond/fab/WaferLab')),
  'sand-parts': lazy(() => import('@/motion/computer/beyond/fab/Pictures').then((m) => ({ default: m.SandParts }))),
  'euv-parts': lazy(() => import('@/motion/computer/beyond/fab/Pictures').then((m) => ({ default: m.EuvParts }))),
  'chiplet-parts': lazy(() => import('@/motion/computer/beyond/fab/Pictures').then((m) => ({ default: m.StackParts }))),
  'whole-story': lazy(() => import('@/motion/computer/beyond/story/StoryFilm')),
  'app-blocks': lazy(() => import('@/motion/computer/beyond/today/BlocksLab')),
  'power-on': lazy(() => import('@/motion/computer/beyond/today/PowerLab')),
  'key-way': lazy(() => import('@/motion/computer/beyond/today/KeyLab')),
  'machine-parts': lazy(() => import('@/motion/computer/beyond/today/MachineParts')),
  'machine-race': lazy(() => import('@/motion/computer/beyond/today/MachinesLab')),
  'module-parts': lazy(() => import('@/motion/computer/beyond/photo/PhotoParts').then((m) => ({ default: m.ModuleParts }))),
  'pull-a-drive': lazy(() => import('@/motion/computer/beyond/safe/DrivesLab')),
  'whose-memory': lazy(() => import('@/motion/computer/beyond/cpu/WhoseMemory')),
  'laptop-zoom': lazy(() => import('@/motion/computer/beyond/zoom/ZoomExplorer')),
} as const

export type LabName = keyof typeof LABS
