import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/js'

const slips: PackSlips = {
  'clock-on': {
    untouched: swap(s['clock-on'], ['[hour, minute] = moveOn(', 'moveOn(']),
    seventy: swap(s['clock-on'], ['  minute += passed;\n  if (minute >= 60) {\n    minute -= 60;\n    hour = (hour + 1) % 24;\n  }', '  minute += passed;']),
    sixty: swap(s['clock-on'], ['  if (minute >= 60) {', '  if (minute > 60) {']),
  },
  'back-of-queue': {
    lost: swap(s['back-of-queue'], ['  const first = queue[0];\n  for (let i = 1; i < queue.length; i++) {\n    queue[i - 1] = queue[i];\n  }\n  const last = queue.length - 1;\n  queue[last] = first;', '  for (let i = 1; i < queue.length; i++) {\n    queue[i - 1] = queue[i];\n  }\n  const last = queue.length - 1;\n  queue[last] = queue[0];']),
    same: prog`
function nextTurn(queue) {
  // nothing reaches the list
}

// This part reads queue.
const queue = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

console.log(queue.join(" "));
`,
  },
  pour: {
    spill: swap(s.pour, ['  let amount = room - second;\n  if (first < amount) {\n    amount = first;\n  }', '  const amount = first;']),
    magic: swap(s.pour, ['return [first - amount,', 'return [first,']),
  },
  'in-place': {
    spoiled: swap(s['in-place'], ['[...row].sort', 'row.sort']),
    movers: swap(s['in-place'], ['own[i] === row[i]', 'own[i] !== row[i]']),
  },
}
export default slips
