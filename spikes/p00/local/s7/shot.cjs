const { chromium } = require('playwright')
;(async () => {
  const b = await chromium.launch()
  const p = await b.newPage({ viewport: { width: 3400, height: 900 }, deviceScaleFactor: 1 })
  await p.goto('file://' + __dirname + '/../' + (process.env.ORDER ? 'compare-order.html' : 'compare.html'))
  const secs = await p.$$('section')
  for (let i = 0; i < secs.length; i++) await secs[i].screenshot({ path: __dirname + `/s7${process.env.ORDER ? 'o' : ''}-${i + 1}.png` })
  await b.close()
})()
