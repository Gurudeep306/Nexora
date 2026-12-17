#!/usr/bin/env node
'use strict';
/*
  The Ink figure grammar's per-frame state limits (docs/redesign/03 §G6,
  research/12 §2.6): at most one current, two compared, one named and one
  error or warn in any frame of any animation on the site.

    node scripts/motion/state-limits.cjs                   list the runs that break them
    node scripts/motion/state-limits.cjs --write-baseline  record today's counts

  A ratchet, like the banned list: tests/fixtures/motion-state-limits.json
  holds, per run, how many frames broke a limit when the grammar landed. The
  test (tests/nexora-motion.test.js) fails when a run's count rises or a run
  not in the file breaks a limit. Fix a lesson's steps to lower its count,
  then write the baseline again; never raise it by hand.
*/
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const H = require('../../tests/helpers/motion-check.js');

const BASELINE = path.join(__dirname, '..', '..', 'tests', 'fixtures', 'motion-state-limits.json');

/** { "<set>:<run id>": frames breaking a limit } for every run on the site. */
async function stateLimitCounts() {
  const G = await import(pathToFileURL(path.join(__dirname, '..', '..', 'client', 'src', 'motion', 'grammar.ts')).href);
  const { runs } = await H.loadRuns(['library', 'dsa', 'gate']);
  const out = {};
  const first = {};
  for (const r of runs) {
    const key = `${r.set}:${r.id}`;
    r.frames.forEach((f, i) => {
      const p = G.stateLimitProblems(f);
      if (!p.length) return;
      out[key] = (out[key] ?? 0) + 1;
      first[key] ??= `frame ${i}: ${p.join(', ')}`;
    });
  }
  return { counts: out, first, runs: runs.length };
}

module.exports = { stateLimitCounts, BASELINE };

if (require.main === module) {
  stateLimitCounts().then(({ counts, first, runs }) => {
    const keys = Object.keys(counts).sort();
    if (process.argv.includes('--write-baseline')) {
      fs.writeFileSync(BASELINE, JSON.stringify(Object.fromEntries(keys.map((k) => [k, counts[k]])), null, 1) + '\n');
      console.log(`Wrote ${keys.length} runs (of ${runs}) to ${path.relative(process.cwd(), BASELINE)}.`);
      return;
    }
    for (const k of keys) console.log(`${k}  ${counts[k]} frames  (${first[k]})`);
    console.log(`${keys.length} of ${runs} runs break a state limit.`);
  });
}
