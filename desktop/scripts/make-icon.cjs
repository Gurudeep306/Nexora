/*
  Draws the Mac app icon (icons/app-icon.png, 1024 × 1024) from the NexoraGuru
  "One line" mark (client/public/brand/ngmark-tile.svg): the mark on the ink
  tile, in Apple's icon grid (an 824 px rounded square with room for the shadow
  macOS expects). Then `npm run icon` makes every size Tauri needs.

    node scripts/make-icon.cjs && npm run icon
*/
const fs = require('fs')
const path = require('path')
const { chromium } = require(require.resolve('playwright', { paths: [path.join(__dirname, '../../client')] }))

const tile = fs.readFileSync(path.join(__dirname, '../../client/public/brand/ngmark-tile.svg'), 'utf8')
// Keep only the mark (the group), not the tile's own square.
const mark = tile.match(/<g [\s\S]*<\/g>/)[0].replace('scale(0.78)', 'scale(0.74)')

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    <filter id="drop" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#000" flood-opacity="0.28"/>
    </filter>
  </defs>
  <rect x="100" y="100" width="824" height="824" rx="185" fill="#16171a" filter="url(#drop)"/>
  <rect x="100.5" y="100.5" width="823" height="823" rx="184.5" fill="none" stroke="#ffffff" stroke-opacity="0.08"/>
  <g transform="translate(100 100) scale(25.75)">${mark}</g>
</svg>`

;(async () => {
  const b = await chromium.launch()
  const p = await b.newPage({ viewport: { width: 1024, height: 1024 }, deviceScaleFactor: 1 })
  await p.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`)
  const out = path.join(__dirname, '../icons/app-icon.png')
  await p.locator('svg').screenshot({ path: out, omitBackground: true })
  await b.close()
  console.log('wrote', path.relative(process.cwd(), out))
})()
