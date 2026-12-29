/* Several jobs on one processor, and only so many of them in memory at a time. A job keeps the processor until it needs a device. */
export interface Work { name: string; bursts: number[] }
export type Kind = 'run' | 'io' | 'ready' | 'out'
export interface Span { kind: Kind; from: number; to: number }
export interface Plan { cpu: { from: number; to: number; name: string | null }[]; lives: Record<string, Span[]>; end: number; busy: number }

export function readWork(text: string, most: number, longest: number): Work[] {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean)
  if (!lines.length) throw new Error('Write one line for each: a name, then CPU, waiting, CPU and so on, like A 30,70,30.')
  if (lines.length > most) throw new Error(`This picture has room for ${most} lines.`)
  const all = lines.map((l) => {
    const [name, bursts, ...rest] = l.replace(/\s*,\s*/g, ',').split(/\s+/)
    if (!bursts || rest.length) throw new Error(`“${l}”: write a name and the times, like A 30,70,30.`)
    if (name.length > 3) throw new Error(`“${name}” is too long for a card; use up to 3 letters.`)
    const b = bursts.split(',')
    if (b.some((x) => !/^[1-9]\d?$/.test(x))) throw new Error(`“${l}”: use whole numbers from 1 to 99.`)
    if (b.length % 2 === 0) throw new Error(`“${l}”: the last time must be for the processor, so write 1, 3 or 5 times.`)
    if (b.length > 5) throw new Error(`“${l}”: up to 5 times fit into the picture.`)
    return { name, bursts: b.map(Number) }
  })
  if (new Set(all.map((w) => w.name)).size < all.length) throw new Error('Two lines have the same name.')
  if (all.reduce((a, w) => a + w.bursts.reduce((x, y) => x + y, 0), 0) > longest) throw new Error(`Together they need more than ${longest} units; the picture has no room for more.`)
  return all
}

export function run(jobs: Work[], degree: number): Plan {
  const lives: Record<string, Span[]> = Object.fromEntries(jobs.map((j) => [j.name, []]))
  const next = new Map(jobs.map((j) => [j.name, 0]))
  // Who can use the processor, and since when.
  const ready: { name: string; at: number }[] = []
  let loaded = 0
  const load = (t: number) => { if (loaded < jobs.length) { const n = jobs[loaded++].name; if (t) lives[n].push({ kind: 'out', from: 0, to: t }); ready.push({ name: n, at: t }) } }
  for (let i = 0; i < degree; i++) load(0)
  const cpu: Plan['cpu'] = []
  let t = 0
  while (ready.length) {
    const first = ready.reduce((a, b) => (b.at < a.at ? b : a))
    ready.splice(ready.indexOf(first), 1)
    if (first.at > t) { cpu.push({ from: t, to: first.at, name: null }); t = first.at }
    const mine = lives[first.name]
    if (first.at < t) mine.push({ kind: 'ready', from: first.at, to: t })
    const job = jobs.find((j) => j.name === first.name)!
    const k = next.get(first.name)!
    const to = t + job.bursts[k]
    cpu.push({ from: t, to, name: first.name })
    mine.push({ kind: 'run', from: t, to })
    t = to
    if (k + 1 < job.bursts.length) {
      mine.push({ kind: 'io', from: t, to: t + job.bursts[k + 1] })
      next.set(first.name, k + 2)
      ready.push({ name: first.name, at: t + job.bursts[k + 1] })
    } else load(t)
  }
  return { cpu, lives, end: t, busy: cpu.reduce((a, s) => a + (s.name ? s.to - s.from : 0), 0) }
}
export const during = (p: Plan, name: string, t: number): Kind | 'done' => p.lives[name].find((s) => s.from < t && t <= s.to)?.kind ?? 'done'
