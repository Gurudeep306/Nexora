const { chromium } = require('playwright')
;(async () => {
  const flag = process.argv[2] === '2g'
  const b = await chromium.launch({ args: flag ? ['--force-effective-connection-type=2G'] : [] })
  const c = await b.newContext(); const [n, v] = require('fs').readFileSync('/tmp/cj', 'utf8').split('\n').find((l) => l.includes('nx.sid')).split('\t').slice(5)
  await c.addCookies([{ name: n, value: v, url: 'http://127.0.0.1:3300' }])
  const p = await c.newPage(); const t0 = Date.now(); const seen = []
  p.on('request', (r) => { if (r.resourceType() === 'script') seen.push([Date.now() - t0, r.url().replace('http://127.0.0.1:3300/assets/', '')]) })
  await p.goto('http://127.0.0.1:3300/courses/dsa/binary-search', { waitUntil: 'load' }); await p.waitForTimeout(9000)
  console.log('effectiveType', await p.evaluate(() => navigator.connection && navigator.connection.effectiveType), 'scripts', seen.length)
  for (const [t, u] of seen) if (/Hub|Analytics|Profile|Achiev|Problems|Gate|Courses|People|Cartesian/.test(u)) console.log(t, u)
  await b.close()
})()
