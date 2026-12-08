const { chromium } = require('playwright')
;(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); await p.goto('file://' + __dirname + '/index.html')
  const cdp = await b.newBrowserCDPSession(); const info = await cdp.send('SystemInfo.getInfo')
  console.log(JSON.stringify({ gpu: info.gpu.devices.map(d => d.deviceString || d.vendorString), feat: info.gpu.featureStatus ?? null, aux: info.gpu.auxAttributes?.gl_renderer }))
  console.log('WebGL:', await p.evaluate(() => { const g = document.createElement('canvas').getContext('webgl'); const d = g && g.getExtension('WEBGL_debug_renderer_info'); return d ? g.getParameter(d.UNMASKED_RENDERER_WEBGL) : 'none' }))
  await b.close()
})()
