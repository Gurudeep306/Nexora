const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path')
const dir = path.join(__dirname, 'dist')
const types = { '.js': 'text/javascript', '.wasm': 'application/wasm', '.html': 'text/html', '.ts': 'text/plain' }
const srv = http.createServer((q, r) => { const f = path.join(dir, q.url.split('?')[0]); r.writeHead(200, { 'content-type': types[path.extname(f)] || 'text/plain' }); r.end(fs.readFileSync(f)) }).listen(0, async () => {
  const port = srv.address().port, b = await chromium.launch()
  for (const t of ['sucrase', 'ts', 'blank', 'esbuild']) {
    const rows = []
    for (let k = 0; k < 3; k++) {
      const c = await b.newContext(); const p = await c.newPage(); const cdp = await c.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
      await p.goto(`http://localhost:${port}/page.html?t=${t}`); await p.waitForFunction(() => window.R, null, { timeout: 120000 }); rows.push(await p.evaluate(() => window.R)); await c.close()
    }
    const f = (k) => rows.map((r) => r[k].toFixed(1)).join(' / ')
    console.log(t.padEnd(8), 'ready', f('ready'), 'ms | first', f('first'), 'ms | 77 lines', f('small'), 'ms | 770 lines', f('large'), 'ms')
  }
  await b.close(); srv.close()
})
