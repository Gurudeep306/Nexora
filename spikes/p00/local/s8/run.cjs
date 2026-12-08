const { chromium } = require('playwright')
;(async () => {
  const b = await chromium.launch()
  for (const rate of [1, 2, 4]) for (let rep = 0; rep < 3; rep++) {
    const c = await b.newContext(); const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message))
    let bytes = 0; p.on('response', (r) => { bytes += +(r.headers()['content-length'] || 0) })
    const cdp = await c.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate })
    await p.goto('http://127.0.0.1:8792/index.html'); await p.waitForFunction(() => window.__ready, null, { timeout: 60000 })
    const r = await p.evaluate(() => window.__go()); console.log(JSON.stringify({ cpuSlowdown: rate, rep, ...r, transferBytes: bytes, errs })); await c.close()
  }
  await b.close()
})()
