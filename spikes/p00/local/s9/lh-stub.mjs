import fs from 'node:fs'
import puppeteer from 'puppeteer-core'
import lighthouse from 'lighthouse'
const browser = await puppeteer.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--headless=new', '--no-sandbox'] })
const page = await browser.newPage()
const r = await lighthouse('http://127.0.0.1:8793/index.html', { onlyCategories: ['performance'], throttlingMethod: 'devtools', formFactor: 'mobile', output: 'json' }, undefined, page)
const a = r.lhr.audits
const base = { fcp: a['first-contentful-paint'].numericValue | 0, lcp: a['largest-contentful-paint'].numericValue | 0, tti: a.interactive.numericValue | 0, tbt: a['total-blocking-time'].numericValue | 0, bytes: a['total-byte-weight'].numericValue, requests: a['network-requests'].details.items.length }
// Then the on-demand engine, on the same phone profile (Lighthouse's mobile numbers, applied by hand).
const cdp = await page.createCDPSession()
await cdp.send('Network.enable'); await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })
await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 562.5, downloadThroughput: 1474.56 * 1024 / 8, uploadThroughput: 675 * 1024 / 8 })
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
await page.goto('http://127.0.0.1:8793/index.html', { waitUntil: 'load' })
let engBytes = 0; cdp.on('Network.loadingFinished', (e) => { engBytes += e.encodedDataLength })
await page.click('#run'); await page.waitForFunction(() => window.__engine, { timeout: 120000 })
const eng = await page.evaluate(() => window.__engine)
const heap = await page.evaluate(() => Math.round(performance.memory.usedJSHeapSize / 1048576))
console.log(JSON.stringify({ ...base, engine: { ...eng, downloadBytes: engBytes }, jsHeapMBAfterRun: heap }))
await browser.close()
