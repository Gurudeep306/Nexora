// S6 (throwaway, automated part): after a form POST, does a reload send the POST again?
// Top level and inside a frame, in Chromium, Firefox and WebKit under Playwright. Playwright
// cannot see or answer browser-chrome prompts (the "resend?" sheet), so a prompt shows up here
// only as a reload that does not finish; the wording and screenshots are taken by a person.
const http = require('http')
const pw = require('playwright')
let posts = 0
const page = (body) => `<!doctype html><meta charset="utf-8"><title>S6</title><body>${body}</body>`
const server = http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/buy') { posts++; let b = ''; req.on('data', (d) => (b += d)); req.on('end', () => { res.writeHead(200, { 'content-type': 'text/html', 'cache-control': 'no-store' }); res.end(page(`<h1 id="done">Bought (POST #${posts})</h1>`)) }); return }
  if (req.url === '/top') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end(page('<form method="post" action="/buy"><input name="item" value="book"><button id="buy">Buy</button></form>')) }
  if (req.url === '/frame') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end(page('<iframe name="f" src="/top" width="400" height="200"></iframe>')) }
  res.writeHead(404); res.end()
})
const settle = (ms) => new Promise((r) => setTimeout(r, ms))
async function trial(type, where, how) {
  const b = await pw[type].launch(); const p = await b.newPage(); const dialogs = []
  p.on('dialog', async (d) => { dialogs.push({ type: d.type(), message: d.message() }); await d.dismiss() })
  const base = `http://127.0.0.1:${server.address().port}`
  let note = null
  try {
    await p.goto(base + (where === 'top' ? '/top' : '/frame'))
    const scope = where === 'top' ? p : p.frame({ name: 'f' })
    await Promise.all([where === 'top' ? p.waitForURL('**/buy') : scope.waitForURL('**/buy'), scope.click('#buy')])
    const before = posts
    const reload = how === 'page.reload()' ? p.reload({ timeout: 8000 }) : (where === 'top' ? p : p.frame({ name: 'f' })).evaluate(() => location.reload())
    await Promise.race([reload.then(() => 'finished', (e) => 'error: ' + e.message.split('\n')[0]), settle(8000).then(() => 'did not finish in 8 s')]).then((x) => (note = x))
    await settle(1500)
    const f = where === 'top' ? p : p.frame({ name: 'f' })
    const shown = f ? await f.evaluate(() => document.body.innerText.slice(0, 80)).catch(() => '(unreadable)') : '(frame gone)'
    return { browser: type, version: b.version(), where, how, postsSentAgain: posts - before, reload: note, shownAfter: shown, dialogs }
  } catch (e) { return { browser: type, where, how, error: e.message.split('\n')[0] } } finally { await b.close() }
}
server.listen(0, async () => {
  const out = []
  for (const type of ['chromium', 'firefox', 'webkit']) for (const [where, how] of [['top', 'page.reload()'], ['top', 'location.reload()'], ['frame', 'location.reload()'], ['frame', 'page.reload()']]) {
    const r = await trial(type, where, how).catch((e) => ({ browser: type, where, how, error: e.message.split('\n')[0] })); console.log(JSON.stringify(r)); out.push(r)
  }
  require('fs').writeFileSync('out/s6.json', JSON.stringify(out, null, 1)); server.close()
})
