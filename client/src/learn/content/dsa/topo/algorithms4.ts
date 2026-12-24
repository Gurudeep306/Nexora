import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { byName, parseEdges, randomEdges } from '../graph-basics/kit'

/* Topological sort — part 4: the plain first attempt, before Kahn's algorithm. */

export const topoRescan: Algorithm = {
  id: 'topo-rescan',
  story: true,
  title: 'The plain way: scan the list again and again',
  blurb: 'Read the task list from the top until a task with nothing left to wait for turns up. Do it, and start again from the top.',
  legend: { active: 'task being looked at', compare: 'what it still waits for', done: 'finished', found: 'free: do it now' },
  inputs: [{ name: 'edges', label: 'Rules (A-B: A before B)', type: 'string', default: 'D-B E-C B-A C-A', hint: 'Arrows like A-B' }],
  random: () => ({ edges: randomEdges(5, 2, { dag: true }) }),
  code: {
    pseudo: `
looks ← 0                                   // @init
repeat until every task is done
  for each unfinished task, from the top
    looks ← looks + 1                       // @look
    if everything it needs is done
      do the task; go back to the top       // @take
  if no task was free: there is a loop      // @stuck
print looks                                 // @done`,
  },
  run: ({ edges }) => {
    const { nodes, edges: E } = parseEdges(String(edges), { maxNodes: 7 })
    const list = [...nodes].sort(byName)
    return trace((t) => {
      const G = t.graph('g', list, E, { directed: true, label: 'an arrow means "before"' })
      const R = t.grid('list', [list.map(() => 'to do')], { label: 'the task list, read from the left', colLabels: list })
      const done = new Set<string>()
      const order: string[] = []
      let looks = 0
      const paint = () => {
        G.clear()
        R.clear()
        for (const x of done) {
          G.role(x, 'done')
          R.role(0, list.indexOf(x), 'done')
        }
      }
      t.step('init', `${list.length} tasks and ${E.length} rules. We will read the list from the top each time.`, { looks, done: 0 })
      while (done.size < list.length) {
        let took = false
        for (const x of list) {
          if (done.has(x)) continue
          looks++
          const need = E.filter((e) => e.to === x && !done.has(e.from)).map((e) => e.from)
          paint()
          R.role(0, list.indexOf(x), 'active')
          if (need.length) {
            for (const n of need) G.role(n, 'compare').edgeRole(n, x, 'compare')
            t.step('look', `Look ${looks}: ${x} still waits for ${need.join(' and ')}. Move on.`, { looks, done: done.size })
            continue
          }
          done.add(x)
          order.push(x)
          paint()
          R.set(0, list.indexOf(x), `#${order.length}`)
          G.role(x, 'found')
          t.step('take', `Look ${looks}: ${x} waits for nothing. Do it now${done.size < list.length ? ', then go back to the top of the list' : ''}.`, { looks, done: done.size })
          took = true
          break
        }
        if (!took) {
          t.step('stuck', 'A whole scan found nobody free. The tasks left are waiting for each other in a loop.', { looks, done: done.size })
          return
        }
      }
      paint()
      t.step('done', `Order: ${order.join(' ')}. It took ${looks} looks for only ${E.length} rules, because the blocked tasks were asked again on every scan. Next: let finished tasks report instead.`, { looks, done: done.size })
    })
  },
}

export const algorithms4: Algorithm[] = [topoRescan]
