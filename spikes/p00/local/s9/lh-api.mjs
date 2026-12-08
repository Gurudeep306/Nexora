// S9: Lighthouse (mobile preset, devtools throttling) on a puppeteer page; optionally with
// data-saver reported, so the site skips its idle prefetch and only the lesson page loads.
import fs from 'node:fs'
import puppeteer from 'puppeteer-core'
import lighthouse from 'lighthouse'
const [url, out, saver] = process.argv.slice(2)
const browser = await puppeteer.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--headless=new', '--no-sandbox'] })
const page = await browser.newPage()
const [n, v] = fs.readFileSync('/tmp/cj', 'utf8').split('\n').find((l) => l.includes('nx.sid')).split('\t').slice(5)
await browser.setCookie({ name: n, value: v, domain: '127.0.0.1', path: '/' })
if (saver === 'saver') await page.evaluateOnNewDocument(() => { Object.defineProperty(navigator, 'connection', { get: () => ({ saveData: true, effectiveType: '4g', addEventListener() {}, removeEventListener() {} }) }) })
const r = await lighthouse(url, { onlyCategories: ['performance'], throttlingMethod: 'devtools', formFactor: 'mobile', output: 'json' }, undefined, page)
fs.writeFileSync(out, r.report)
const a = r.lhr.audits, it = a['network-requests'].details.items
const heap = await page.evaluate(() => performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null)
console.log(JSON.stringify({ saver: saver === 'saver', requests: it.length, scripts: it.filter((x) => x.resourceType === 'Script').length, fcp: a['first-contentful-paint'].numericValue | 0, lcp: a['largest-contentful-paint'].numericValue | 0, tti: a.interactive.numericValue | 0, tbt: a['total-blocking-time'].numericValue | 0, bytes: a['total-byte-weight'].numericValue, jsHeapMB: heap, cpu: r.lhr.configSettings.throttling.cpuSlowdownMultiplier, rtt: r.lhr.configSettings.throttling.rttMs, kbps: r.lhr.configSettings.throttling.throughputKbps }))
await browser.close()
