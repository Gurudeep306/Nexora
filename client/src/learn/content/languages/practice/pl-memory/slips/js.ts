import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/js'

const slips: PackSlips = {
  joined: {
    over: swap(s.joined, ['  for (const x of b) {\n    fresh.push(x);', '  while (fresh.length < a.length + b.length) fresh.push(0);\n  for (let i = 0; i < b.length; i++) {\n    fresh[i] = b[i];']),
    turned: swap(s.joined, ['  for (const x of a) {\n    fresh.push(x);\n  }\n  for (const x of b) {', '  for (const x of b.concat(a)) {']),
    grown: swap(s.joined, ['  const fresh = [];\n  for (const x of a) {\n    fresh.push(x);\n  }', '  const fresh = a;']),
  },
  photos: {
    'same-boxes': swap(s.photos, ['photos.push([...boxes]);', 'photos.push(boxes);']),
    morning: swap(s.photos, ['  boxes[box - 1]++;\n  photos.push([...boxes]);', '  photos.push([...boxes]);\n  boxes[box - 1]++;']),
    'today-only': swap(s.photos, ['  const box = Number(word);', '  const box = Number(word);\n  boxes.fill(0);']),
  },
  highest: {
    'second-time': swap(s.highest, ['(stack.length >', '(stack.length >=']),
    'never-returns': swap(s.highest, ['  if (word === "-") {\n    stack.pop();\n  } else {', '  if (word !== "-") {']),
    'not-a-copy': swap(s.highest, ['const stack = [];', 'const stack = [];\nlet highest = 0;'], ['    if (stack.length > best.length) {\n      best = [...stack];', '    if (stack.length > highest) {\n      highest = stack.length;\n      best = stack;']),
  },
  named: {
    names: swap(s.named, ['const alive = new Set(holds.values());\nalive.delete(0);', 'const alive = { size: [...holds.values()].filter((block) => block !== 0).length };']),
    'every-new': swap(s.named, ['const alive = new Set(holds.values());\nalive.delete(0);', 'const alive = { size: made };']),
  },
}
export default slips
