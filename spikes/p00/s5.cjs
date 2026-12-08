// S5 (throwaway) on a machine with a graphics chip: SVG vs canvas, 50–2,000 moving items, at
// CPU 1× and 4×, plus what Chromium reports about its GPU. Same page as the local run.
const { chromium } = require('playwright')
;(async () => {
  const b = await chromium.launch({ args: ['--enable-gpu', '--ignore-gpu-blocklist'] })
  const bc = await b.newBrowserCDPSession(); const info = await bc.send('SystemInfo.getInfo')
  console.log(JSON.stringify({ gpu: info.gpu.devices.map((d) => d.deviceString || d.vendorString), features: info.gpu.featureStatus }))
  const out = []
  for (const rate of [1, 4]) {
    const c = await b.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
    const p = await c.newPage(); const cdp = await c.newCDPSession(p)
    await cdp.send('Emulation.setCPUThrottlingRate', { rate })
    await p.goto('file://' + __dirname + '/s5.html'); await p.waitForFunction(() => window.__ready)
    for (const n of [50, 200, 500, 2000]) for (const k of ['svg', 'canvas']) { const r = { cpu: rate, ...(await p.evaluate(([k, n]) => window.__run(k, n), [k, n])) }; console.log(JSON.stringify(r)); out.push(r) }
    await c.close()
  }
  require('fs').writeFileSync('out/s5-' + process.platform + '.json', JSON.stringify({ gpu: info.gpu.featureStatus, out }, null, 1))
  await b.close()
})()
