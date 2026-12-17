/*
  The scenes of lesson 15-02 (LESSON-SPEC.md §3, lesson/scene.ts). Each plays
  the toy machine (engines/machine, a Model) with empty cells or a few
  numbers, and writes text, numbers or shades of grey into its 16 cells.
  `type: true` puts a box under the stage for the learner's own word, which
  replaces the scene's text (lesson/scene.ts, typedScene). No words here:
  every label is in en.md.
*/
import type { MachineAction } from '../../../../client/src/engineering/engines/machine/core/engine.ts'

const step: MachineAction = { type: 'step' }
const steps = (n: number): MachineAction[] => Array.from({ length: n }, () => step)
const write = (text: string): MachineAction => ({ type: 'encode', text, cell: 0 })
const set = (cell: number, value: number): MachineAction => ({ type: 'set', cell, value })

/** Sixteen shades of grey, from black (0) to white (255), 17 apart. */
const shadesOfGrey = Array.from({ length: 16 }, (_, i) => i * 17)
/** Adds cell 14 (250) and cell 15 (10), keeps the result in cell 13 and shows it. */
const add = ['load 14', 'add 15', 'store 13', 'print', 'stop', 0, 0, 0, 0, 0, 0, 0, 0, 0, 250, 10]

export const asha = { views: ['bytes', 'machine'], parts: [], machine: [], actions: [write('Asha')] }
export const nameAsha = { views: ['bytes', 'machine'], parts: [], machine: [], actions: [write('Asha')], type: true }
export const ashaBothAsk = { views: ['bytes', 'machine'], parts: [], machine: [], actions: [write('Asha'), write('आशा')], at: 3 }
export const ashaBoth = { views: ['bytes', 'machine'], parts: [], machine: [], actions: [write('Asha'), write('आशा')] }
export const shades = { views: ['picture', 'bytes'], parts: [], machine: shadesOfGrey, actions: [set(0, 255), set(1, 128), set(2, 0)] }
export const addRun = { views: ['bytes', 'machine'], parts: [], machine: add, actions: steps(5) }
export const bigAsk = { views: ['bytes', 'machine'], parts: [], machine: add, actions: [...steps(5), set(13, 300)], at: 7 }
export const bigAll = { views: ['bytes', 'machine'], parts: [], machine: add, actions: [...steps(5), set(13, 300)] }
export const tooLong = { views: ['bytes', 'machine'], parts: [], machine: [], actions: [write('प्रिया')] }
export const namaste = { views: ['bytes', 'machine'], parts: [], machine: [], actions: [write('नमस्ते')], type: true }
