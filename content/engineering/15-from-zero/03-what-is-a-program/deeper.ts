/*
  Run checks of lesson 15-03's Go deeper problems (LESSON-SPEC.md §3): each
  gets the learner's answer and says whether it holds. p1's answer is a toy
  machine program, run by the toy machine itself on two sets of numbers; p3's
  is checked against the tree jsrun's own reader builds (core/read.ts).
*/
import { runProgram } from '../../../../client/src/engineering/engines/machine/core/engine.ts'
import { readProgram } from '../../../../client/src/engineering/engines/machine/core/machine.ts'
import { readTree, type ReadNode } from '../../../../client/src/engineering/engines/jsrun/core/read.ts'

/** p1: cells that add the numbers in cells 13, 14 and 15 and show the sum, whatever they are. */
export async function sumThree(answer: unknown): Promise<boolean> {
  if (typeof answer !== 'string') return false
  let cells: number[]
  try {
    cells = readProgram(answer)
  } catch {
    return false
  }
  if (!cells.length || cells.length > 16) return false
  for (const [a, b, c] of [[5, 6, 7], [10, 20, 30]]) {
    const mem = [...cells, ...Array(16).fill(0)].slice(0, 16)
    mem[13] = a
    mem[14] = b
    mem[15] = c
    const run = await runProgram(mem)
    if (run.reason !== 'stop' || run.shown.join(',') !== String(a + b + c)) return false
  }
  return true
}

/** The order the parts of a tree are worked out in: the inside first, then what uses them. */
function workOrder(n: ReadNode): string[] {
  const own = n.kind === 'call' ? (n.op ?? n.label) : n.kind === 'value' || n.kind === 'name' || n.kind === 'operator' ? n.label : null
  return [...n.children.flatMap(workOrder), ...(own ? [own] : [])]
}

/** p3: the order show(price + 2)'s parts are worked out in: price, 2, +, show. */
export function treeOrder(answer: unknown): boolean {
  if (typeof answer !== 'string') return false
  const words = answer.split(/[\s,]+/).filter(Boolean)
  const want = workOrder(readTree('show(price + 2)\n')[0])
  return words.length === want.length && words.every((w, i) => w === want[i])
}
