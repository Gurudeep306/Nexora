/* What stands on the laptop's screen: the learner's own code, the line that runs now, and what was printed. */
export const SCREEN = [1536, 960] as const
const MONO = '"JetBrains Mono Variable", "JetBrains Mono", "SFMono-Regular", Menlo, Consolas, monospace'
const UI = 'Inter, system-ui, sans-serif'
const TINT: [RegExp, string][] = [[/^(while|if|else|print|int|let|var)\b/, '#c4a1ff'], [/^\d+/, '#ffc777'], [/^(#|\/\/).*/, '#7a8396'], [/^[A-Za-z_]\w*/, '#e6e9f2'], [/^[=<>!+\-{}()]+/, '#7fd1ff'], [/^\s+/, ''], [/^./, '#e6e9f2']]

export function paint(g: CanvasRenderingContext2D, code: string, line: number, out: number[], state: 'edit' | 'run' | 'done') {
  const [w, h] = SCREEN
  const back = g.createLinearGradient(0, 0, w, h)
  back.addColorStop(0, '#0f1b3a'); back.addColorStop(0.55, '#20204a'); back.addColorStop(1, '#0c3145')
  g.fillStyle = back
  g.fillRect(0, 0, w, h)
  g.fillStyle = 'rgba(8,10,16,0.62)'
  g.fillRect(0, 0, w, 40)
  g.textBaseline = 'middle'
  g.font = `500 21px ${UI}`
  g.fillStyle = '#e8eaf0'
  g.fillText('Nexora', 34, 21)
  const box = (x: number, y: number, a: number, b: number, title: string) => {
    g.save()
    g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 46; g.shadowOffsetY = 18
    g.fillStyle = '#12141c'
    g.beginPath(); g.roundRect(x, y, a, b, 16); g.fill()
    g.restore()
    ;['#ec6a5e', '#f4bf4f', '#62c554'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(x + 28 + i * 26, y + 27, 7.5, 0, 7); g.fill() })
    g.font = `500 20px ${UI}`; g.fillStyle = '#8d94a6'; g.textAlign = 'center'
    g.fillText(title, x + a / 2, y + 27)
    g.textAlign = 'left'
  }
  const lines = code.split('\n')
  const size = Math.min(44, Math.floor(690 / Math.max(9, lines.length) / 1.55))
  const step = size * 1.55
  box(60, 84, 880, 800, 'program')
  lines.slice(0, 24).forEach((t, i) => {
    const y = 172 + i * step
    if (i + 1 === line && state === 'run') {
      g.fillStyle = 'rgba(64,150,255,0.26)'; g.fillRect(60, y - step / 2, 880, step)
      g.fillStyle = '#4aa3ff'; g.fillRect(60, y - step / 2, 6, step)
    }
    g.font = `500 ${size}px ${MONO}`
    g.fillStyle = '#4f576a'; g.textAlign = 'right'; g.fillText(String(i + 1), 130, y); g.textAlign = 'left'
    let [x, rest] = [160, t]
    while (rest) {
      const [re, tint] = TINT.find(([r]) => r.test(rest))!
      const word = re.exec(rest)![0]
      if (tint) { g.fillStyle = tint; g.fillText(word, x, y) }
      x += g.measureText(word).width
      rest = rest.slice(word.length)
    }
  })
  box(980, 84, 496, 800, 'output')
  g.font = `500 44px ${MONO}`
  g.fillStyle = '#8d94a6'
  g.fillText(state === 'edit' ? '$' : '$ run', 1016, 176)
  g.fillStyle = '#6ff0a8'
  out.slice(-9).forEach((v, i) => g.fillText(String(v), 1016, 244 + i * 66))
  if (state === 'done') { g.fillStyle = '#8d94a6'; g.fillText('$', 1016, 244 + Math.min(9, out.length) * 66) }
}
