import { run, startup, instrument, PROGRAM } from './spike.mjs'
const { table } = instrument(PROGRAM)
console.log('statements instrumented:', table.length)
console.log('startup ms:', (await startup()).toFixed(1))
for (const mode of ['batched', 'crossing']) {
  const rs = []
  for (let i = 0; i < 7; i++) rs.push(await run(mode))
  const ms = rs.map((r) => r.ms).sort((a, b) => a - b)
  console.log(mode, 'steps', rs[0].steps, 'median ms', ms[3].toFixed(1), 'min', ms[0].toFixed(1), 'max', ms[6].toFixed(1))
}
