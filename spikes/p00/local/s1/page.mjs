import { run, startup } from './spike.mjs'
window.__go = async () => {
  const out = { startup: await startup(), batched: [], crossing: [], rich: [] }
  for (let i = 0; i < 7; i++) out.rich.push(await run('rich'))
  for (let i = 0; i < 7; i++) out.batched.push(await run('batched'))
  for (let i = 0; i < 7; i++) out.crossing.push(await run('crossing'))
  return out
}
window.__ready = true
