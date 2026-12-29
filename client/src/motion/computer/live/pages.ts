/* The pictures on the screen of the laptop in the labs of chapter 18, painted by hand like live/screen.ts: what stands there after the power button, and the letter that was typed. */
import type { Shows } from '../beyond/rules/today.ts'

export const PAGE_PX = [1536, 960] as const
const MONO = '"JetBrains Mono Variable", "JetBrains Mono", "SFMono-Regular", Menlo, Consolas, monospace'
const UI = 'Inter, system-ui, sans-serif'
type G = CanvasRenderingContext2D
const [W, H] = PAGE_PX

const sheet = (g: G, color: string) => { g.fillStyle = color; g.fillRect(0, 0, W, H); g.textBaseline = 'middle'; g.textAlign = 'left' }
/** Lines of a console: a grey part in front, then the words. */
function lines(g: G, list: [string, string][]) {
  sheet(g, '#040507')
  g.font = `500 50px ${MONO}`
  list.forEach(([a, b], i) => {
    const y = 90 + i * 84
    g.fillStyle = '#8b93a3'
    g.fillText(a, 66, y)
    g.fillStyle = '#e6e9ef'
    g.fillText(b, 66 + (a ? g.measureText(`${a} `).width : 0), y)
  })
}
const LOG = ['memory: 16 GB', 'cores: 8 awake', 'virtual memory: on', 'disk: found, 512 GB', 'keyboard, touchpad: ready', 'network: ready', 'starting the first process ...']

/** The desktop is a picture of its own (in the model), so it is not painted here. */
export function paintBoot(g: G, shows: Exclude<Shows, 'desktop'>) {
  if (shows === 'text') lines(g, LOG.map((t, i) => [`[ ${(0.02 + i * 0.147).toFixed(3)} ]`, t]))
  else if (shows === 'panic') lines(g, [['[ 0.020 ]', LOG[0]], ['[ 0.167 ]', LOG[1]], ['[ 0.931 ]', 'no driver for the disk'], ['[ 0.932 ]', 'cannot find the first process'], ['', ''], ['', 'The kernel stops here.']])
  else if (shows === 'disk') lines(g, [['', 'No bootable device found.'], ['', 'Insert a disk with a system'], ['', 'and press any key.'], ['', '_']])
  else {
    sheet(g, shows === 'dark' ? '#000' : '#040507')
    if (shows === 'dark') return
    g.textAlign = 'center'
    g.fillStyle = '#f1f3f7'
    g.font = `600 118px ${UI}`
    g.fillText('NEXORA', W / 2, 420)
    for (const [w, c] of [[560, '#2a2e38'], [258, '#e6e9ef']] as const) { g.fillStyle = c; g.beginPath(); g.roundRect(W / 2 - 280, 560, w, 14, 7); g.fill() }
  }
}

/** A page with a line of text; `last` is the letter that has just arrived. */
export function paintLetter(g: G, text: string, last: string) {
  sheet(g, '#14171f')
  g.fillStyle = '#1f2430'
  g.fillRect(0, 0, W, 84)
  g.font = `500 42px ${UI}`
  g.fillStyle = '#9aa3b5'
  g.fillText('letter.txt', 40, 44)
  g.font = `400 104px ${UI}`
  let [x, y] = [84, 220]
  const words = text.split(/(?<= )/)
  words.forEach((w, i) => {
    const end = i === words.length - 1
    if (x + g.measureText(w.trimEnd() + (end ? last : '')).width > W - 84) { x = 84; y += 150 }
    g.fillStyle = '#eef0f4'
    g.fillText(w, x, y)
    x += g.measureText(w).width
    if (!end) return
    if (last) {
      const m = g.measureText(last).width
      g.fillStyle = '#2f6fd8'
      g.beginPath(); g.roundRect(x - 2, y - 64, m + 8, 128, 10); g.fill()
      g.fillStyle = '#fff'
      g.fillText(last, x + 2, y)
      x += m + 8
    }
    g.fillStyle = '#8ab8ff'
    g.fillRect(x + 6, y - 58, 7, 116)
  })
}
