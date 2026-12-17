// Records of the toy machine (P42) for the cross-browser determinism test
// (scripts/engineering/determinism.mjs): the sum of 1 to 10, the same sum
// overflowing past 255, an endless loop stopped at its limit, and text
// written as UTF-8 bytes. The machine is pure, so every browser must give the
// same canonical event log as Node.
import type { RunRecord } from '../../../client/src/engineering/contracts.ts'

// load 13, add 14, store 13, load 14, subtract 15, store 14, ifzero 8, jump 0, load 13, print, stop
const SUM = [29, 62, 45, 30, 79, 46, 104, 80, 29, 112, 0, 0, 0, 0]
const record = (cells: number[], actions: unknown[], knobs: RunRecord['knobs'] = {}): RunRecord => ({ engine: 'machine', engineVersion: '1.0.0', seed: 1, knobs, inputs: { cells }, actions })

export const MACHINE_RECORDS: RunRecord[] = [
  record([...SUM, 10, 1], [{ type: 'step' }, { type: 'step' }, { type: 'run' }]),
  record([...SUM, 30, 1], [{ type: 'run' }, { type: 'set', cell: 14, value: 300 }, { type: 'reset' }, { type: 'run' }]),
  record([80], [{ type: 'run' }], { limit: 40 }),
  record([], [{ type: 'encode', text: 'Asha आशा 😀', cell: 0 }, { type: 'set', cell: 0, value: -1 }]),
]
