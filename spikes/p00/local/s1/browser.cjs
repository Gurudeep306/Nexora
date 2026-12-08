const { chromium } = require('playwright')
;(async () => {
  const b = await chromium.launch()
  for (const rate of [1, 4, 6]) {
    const c = await b.newContext()
    const p = await c.newPage()
    const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
    const cdp = await c.newCDPSession(p)
    await cdp.send('Emulation.setCPUThrottlingRate', { rate })
    await p.goto('http://127.0.0.1:8790/s1/index.html')
    await p.waitForFunction(() => window.__ready, null, { timeout: 60000 })
    const r = await p.evaluate(() => window.__go())
    const med = (xs) => xs.map((x) => x.ms).sort((a, b) => a - b)[3]
    console.log(JSON.stringify({ cpuSlowdown: rate, steps: r.batched[0].steps, startupMs: +r.startup.toFixed(1), batchedMedianMs: +med(r.batched).toFixed(1), batchedMaxMs: +Math.max(...r.batched.map((x) => x.ms)).toFixed(1), crossingMedianMs: +med(r.crossing).toFixed(1), richSteps: r.rich[0].steps, richMedianMs: +med(r.rich).toFixed(1), richMaxMs: +Math.max(...r.rich.map((x) => x.ms)).toFixed(1), errs }))
    await c.close()
  }
  await b.close()
})()
