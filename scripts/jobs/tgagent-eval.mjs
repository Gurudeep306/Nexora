#!/usr/bin/env node
/*
  How often the Telegram assistant (src/jobs/tgagent.js) picks the right first
  tool with the right details, on a fixed set of staff instructions. The
  owner's bar (2026-12-21): at least 90%.

  Run it on the server (it needs the assistant's key from Admin → Jobs →
  Telegram → Settings, and the jobs data), or anywhere with the same env:
    node scripts/jobs/tgagent-eval.mjs            # every case
    node scripts/jobs/tgagent-eval.mjs --show     # with each model answer
  It never posts: only the model's first reply is read, no tool is run.
  Each case: an instruction, the tool expected first, and checks on its
  arguments. A case passes when the tool and every check match.
*/
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
const A = require('../../src/jobs/tgagent.js')

const show = process.argv.includes('--show')
if (!(await A.settings()).ready) {
  console.error('The assistant has no key yet: add one in Admin → Jobs → Telegram → Settings.')
  process.exit(2)
}
const r = await A.evaluate()
for (const x of r.cases) console.log(`${x.ok ? 'pass ' : 'FAIL '}  ${x.say}  →  ${x.got ?? (x.error ? `error: ${x.error}` : 'no tool')}${show || !x.ok ? ` (wanted ${x.want ?? 'no tool'})` : ''}`)
console.log(`\n${r.pass} of ${r.total} right (${r.percent}%). The bar is 90%.`)
process.exit(r.percent >= 90 ? 0 : 1)
