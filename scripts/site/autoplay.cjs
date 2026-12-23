/*
  Autoplay check (owner, 2026-12-23: an animation that comes on screen runs
  by itself at 1×). Opens one page of each player in a real browser and checks
  that its first animation waits while off screen, starts when scrolled to,
  pauses while away and carries on, stays as the reader left it once they
  press Pause, and never starts under reduced motion.

    node scripts/site/autoplay.cjs [--base http://localhost:3100]

  Run against a local server signed in as the owner (CRAWL_USER / CRAWL_PASS,
  default vowner / secret123), like scripts/site/crawl.cjs. The rule itself is
  client/src/motion/inView.ts.
*/
const path = require('path')
const { chromium } = require(require.resolve('playwright', { paths: [process.cwd(), path.join(__dirname, '..', '..', 'client')] }))
const at = process.argv.indexOf('--base')
const BASE = at > 0 ? process.argv[at + 1] : 'http://localhost:3100'

/** where: the page; fig: the player; draw: its drawing; open: what the reader does first. The button's name says whether it plays. */
const PLAYERS = [
  { name: 'Figure (Theory of Computation)', where: '/courses/toc/dfa', fig: '.fig', draw: '.fig-draw' },
  { name: 'Notes player', where: '/courses/os/process-states', fig: '.nxv:not(.nxv--placeholder)', draw: '.nxv-stage', near: '.nxv-slot' },
  { name: 'DSA player', where: '/courses/dsa/arrays', fig: '.viz-player', draw: '.viz-stage' },
  { name: 'GATE solution', where: '/gate/practice?q=cse-2024-1-ga-7', fig: '.gsi-walk', draw: '.gsi-stage', open: 'solution' },
]
const wait = (p, ms) => p.waitForTimeout(ms)

async function check(b, player, view) {
  const ctx = await b.newContext({ viewport: { width: view.width, height: 800 }, reducedMotion: view.reduced ? 'reduce' : 'no-preference' })
  await ctx.request.post(`${BASE}/api/user/login`, { data: { username: process.env.CRAWL_USER || 'vowner', password: process.env.CRAWL_PASS || 'secret123' } })
  const p = await ctx.newPage()
  const bad = []
  const say = (ok, what) => ok || bad.push(what)
  try {
    await p.goto(BASE + player.where, { waitUntil: 'domcontentloaded' })
    if (player.open) await openSolution(p)
    if (player.near) await p.locator(player.near).first().scrollIntoViewIfNeeded({ timeout: 15000 })
    const fig = p.locator(player.fig).first()
    await fig.waitFor({ timeout: 15000 })
    const state = () => fig.evaluate((el) => ({ playing: !!el.querySelector('button[aria-label^="Pause"]'), text: el.innerText.replace(/\s+/g, ' ') }))
    const show = () => fig.locator(player.draw).first().evaluate((el) => el.scrollIntoView({ block: 'center' }))
    const leave = () =>
      fig.evaluate((el) => {
        const gap = document.createElement('div')
        gap.id = 'away'
        gap.style.height = '3000px'
        if (!document.getElementById('away')) el.closest('main, body').append(gap)
        const r = el.getBoundingClientRect()
        window.scrollBy(0, r.bottom + 400)
      })
    await show()
    await wait(p, 700)
    const first = await state()
    if (view.reduced) {
      await wait(p, 3500)
      say((await state()).text === first.text, 'moves under reduced motion')
    } else {
      say(first.playing, 'does not start when it comes on screen')
      await wait(p, 9000)
      const later = await state()
      say(later.text !== first.text, 'does not move on')
      await leave()
      await wait(p, 600)
      const away = await state()
      await wait(p, 9500)
      say((await state()).text === away.text, 'keeps playing while off screen')
      await show()
      await wait(p, 700)
      say((await state()).playing, 'does not carry on when it comes back')
      await fig.locator('button[aria-label^="Pause"]').first().click()
      await leave()
      await wait(p, 500)
      await show()
      await wait(p, 900)
      say(!(await state()).playing, 'starts again after the reader paused it')
    }
  } catch (e) {
    bad.push(String(e).split('\n')[0])
  }
  await ctx.close()
  return { name: `${player.name}, ${view.width} px${view.reduced ? ', reduced motion' : ''}`, bad }
}

/** Answer the question so its worked solution opens. */
async function openSolution(p) {
  await p.getByRole('button', { name: 'Show solution', exact: true }).first().click({ timeout: 15000 })
}

;(async () => {
  const b = await chromium.launch()
  const views = [{ width: 1280 }, { width: 360 }, { width: 1280, reduced: true }]
  const results = []
  for (const v of views) results.push(...(await Promise.all(PLAYERS.map((x) => check(b, x, v)))))
  await b.close()
  for (const r of results) console.log(`${r.bad.length ? 'FAIL' : 'ok  '}  ${r.name}${r.bad.length ? `: ${r.bad.join('; ')}` : ''}`)
  process.exit(results.some((r) => r.bad.length) ? 1 : 0)
})()
