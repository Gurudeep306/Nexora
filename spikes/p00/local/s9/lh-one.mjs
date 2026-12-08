import puppeteer from 'puppeteer-core'
import lighthouse from 'lighthouse'
const browser = await puppeteer.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--headless=new', '--no-sandbox'] })
const page = await browser.newPage()
const r = await lighthouse('http://127.0.0.1:8793/' + process.argv[2], { onlyCategories: ['performance'], throttlingMethod: 'devtools', formFactor: 'mobile', output: 'json' }, undefined, page)
const a = r.lhr.audits
console.log(JSON.stringify({ page: process.argv[2], fcp: a['first-contentful-paint'].numericValue | 0, lcp: a['largest-contentful-paint'].numericValue | 0, tti: a.interactive.numericValue | 0, tbt: a['total-blocking-time'].numericValue | 0, bytes: a['total-byte-weight'].numericValue, requests: a['network-requests'].details.items.length }))
await browser.close()
