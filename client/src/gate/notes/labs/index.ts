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
  'laptop-zoom': lazy(() => import('@/motion/computer/beyond/zoom/ZoomExplorer')),
} as const

export type LabName = keyof typeof LABS
