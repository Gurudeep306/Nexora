const { chromium } = require('playwright')
;(async () => {
  const b = await chromium.launch()
  for (const [rate, net] of [[1, false], [4, false], [4, true]]) {
    const c = await b.newContext()
    const p = await c.newPage()
    const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
    let bytes = 0; p.on('response', async (r) => { const l = +(r.headers()['content-length'] || 0); bytes += l })
    const cdp = await c.newCDPSession(p)
    await cdp.send('Emulation.setCPUThrottlingRate', { rate })
    if (net) { await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1638.4 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 }) }
    const t0 = Date.now()
    await p.goto('http://127.0.0.1:8791/index.html')
    await p.waitForFunction(() => window.__ready, null, { timeout: 120000 })
    const r = await p.evaluate(() => window.__go())
    console.log(JSON.stringify({ cpuSlowdown: rate, slow4g: net, wallFromNavMs: Date.now() - t0, ...r, transferBytes: bytes, errs }))
    await c.close()
  }
  await b.close()
})()
