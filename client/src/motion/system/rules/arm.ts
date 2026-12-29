/* The way of a disk's arm under six rules. */
export type Rule = 'fcfs' | 'sstf' | 'scan' | 'cscan' | 'look' | 'clook'
export const RULES: { id: Rule; name: string; say: string }[] = [
  { id: 'fcfs', name: 'FCFS', say: 'in the order they came' },
  { id: 'sstf', name: 'SSTF', say: 'always the nearest one' },
  { id: 'scan', name: 'SCAN', say: 'like a lift, to the very end and back' },
  { id: 'cscan', name: 'C-SCAN', say: 'one way only, then from the other end' },
  { id: 'look', name: 'LOOK', say: 'a lift that turns at the last request' },
  { id: 'clook', name: 'C-LOOK', say: 'one way only, back to the farthest request' },
]
/** end: it goes to the end of the disk, where nobody waits. back: the way back to the other side, without serving. */
export interface Stop { at: number; why: 'serve' | 'end' | 'back' }
export function path(rule: Rule, head: number, queue: number[], last: number, up: boolean): Stop[] {
  const serve = (xs: number[]): Stop[] => xs.map((at) => ({ at, why: 'serve' }))
  if (rule === 'fcfs') return serve(queue)
  if (rule === 'sstf') {
    const left = [...queue]
    const out: number[] = []
    for (let h = head; left.length; h = out.at(-1)!) {
      let k = 0
      left.forEach((x, i) => { if (Math.abs(x - h) < Math.abs(left[k] - h)) k = i })
      out.push(...left.splice(k, 1))
    }
    return serve(out)
  }
  const [end, start] = up ? [last, 0] : [0, last]
  const sorted = [...queue].sort((a, b) => (up ? a - b : b - a))
  const on = sorted.filter((x) => (up ? x >= head : x <= head))
  const behind = sorted.filter((x) => !on.includes(x))
  const tip: Stop[] = (on.at(-1) ?? head) === end ? [] : [{ at: end, why: 'end' }]
  if (rule === 'look') return serve([...on, ...behind.reverse()])
  if (rule === 'scan') return [...serve(on), ...tip, ...serve(behind.reverse())]
  if (rule === 'clook') return [...serve(on), ...serve(behind)]
  // Somebody may wait at the very end it comes back to.
  const back: Stop[] = behind.length && behind[0] !== start ? [{ at: start, why: 'back' }] : []
  return [...serve(on), ...tip, ...back, ...serve(behind)]
}
export const total = (head: number, stops: Stop[]) => stops.reduce((a, s, i) => a + Math.abs(s.at - (i ? stops[i - 1].at : head)), 0)
