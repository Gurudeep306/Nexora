'use strict';
/*
  Hidden tests of the Module 15 lab (server code, RISKS.md R46): two programs
  for the toy machine (engines/machine), written as plain text, one cell per
  line. Part one, sum.txt: n is put in cell 14; it must show 1 + 2 + … + n
  once and stop. Part two, multiply.txt: a in cell 14, b in cell 15; it must
  show a × b, kept to one byte as every number on the machine is (16 × 16
  shows 0), once, and stop. The programs run on the toy machine itself, never
  as code; a run is cut off at the machine's step limit.

  A failure may report the line a program could not be read at, the cell it
  stopped on, or for a fixed case the numbers it showed. A test on a hidden
  variant reports none of its numbers.
*/
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const MACHINE = path.join(__dirname, '..', '..', '..', 'client', 'src', 'engineering', 'engines', 'machine', 'core');
let machineP = null;
/** The toy machine's reader and runner (TypeScript, loaded as the judge loads jsrun). */
function machine() {
  machineP ??= Promise.all([import(pathToFileURL(path.join(MACHINE, 'machine.ts')).href), import(pathToFileURL(path.join(MACHINE, 'engine.ts')).href)]).then(([m, e]) => ({ readProgram: m.readProgram, runProgram: e.runProgram }));
  return machineP;
}

/**
 * Runs one of the learner's programs with these cells set and checks it showed
 * exactly `want`, once, and stopped by itself. `fixed`: the case is not a
 * hidden variant, so what it showed may be reported.
 */
async function check(files, file, inputs, want, fixed) {
  const { readProgram, runProgram } = await machine();
  let cells;
  try {
    cells = readProgram(String(files[file] ?? ''));
  } catch (e) {
    return { pass: false, message: 'eng.ui.lab.fail.program', values: { file, line: e.line ?? 0 } };
  }
  const run = await runProgram(cells, inputs);
  if (run.reason === 'limit') return { pass: false, message: 'eng.ui.lab.fail.limit' };
  if (run.reason === 'not-an-instruction') return { pass: false, message: 'eng.ui.lab.fail.not-instruction', values: { cell: run.at } };
  if (run.shown.length === 1 && run.shown[0] === want) return { pass: true };
  if (run.shown.length !== 1) return { pass: false, message: 'eng.ui.lab.fail.shown-count', values: { count: run.shown.length } };
  return fixed ? { pass: false, message: 'eng.ui.lab.fail.shown', values: { got: String(run.shown[0]) } } : { pass: false, message: 'eng.ui.lab.fail.shown-other' };
}

const sum = (n) => (n * (n + 1)) / 2;

module.exports = {
  module: '15-from-zero',
  version: 1,
  /** one variant: an n for part one (2 to 21) and an a, b for part two (2 to 15 each, so a × b fits in a byte) */
  variant(rng) {
    const n = (lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
    return { n: n(2, 21), a: n(2, 15), b: n(2, 15) };
  },
  tests: [
    { id: 'sum-of-one', run: ({ files }) => check(files, 'sum.txt', { 14: 1 }, 1, true) },
    { id: 'sum-any', run: ({ files, variant }) => check(files, 'sum.txt', { 14: variant.n }, sum(variant.n), false) },
    { id: 'sum-largest', run: ({ files }) => check(files, 'sum.txt', { 14: 22 }, 253, true) },
    { id: 'multiply-any', run: ({ files, variant }) => check(files, 'multiply.txt', { 14: variant.a, 15: variant.b }, variant.a * variant.b, false) },
    { id: 'multiply-by-one', run: ({ files }) => check(files, 'multiply.txt', { 14: 1, 15: 1 }, 1, true) },
    { id: 'multiply-largest', run: ({ files }) => check(files, 'multiply.txt', { 14: 15, 15: 17 }, 255, true) },
    { id: 'multiply-past-255', run: ({ files }) => check(files, 'multiply.txt', { 14: 16, 15: 16 }, 0, true) },
  ],
};
