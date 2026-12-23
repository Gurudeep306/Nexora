import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/python'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  queue: {
    'last-first': swap(s.queue, ['queue.popleft()', 'queue.pop()']),
    'vip-behind': swap(s.queue, ['queue.appendleft', 'queue.append']),
  },
  average: {
    'all-time': swap(s.average, ['deque(maxlen=k)', 'deque()']),
    waits: swap(s.average, ['    print(max(last))', '    if len(last) == k:\n        print(max(last))']),
    'as-text': swap(s.average, ['last.append(int(x))', 'last.append(x)']),
  },
  basket: {
    'as-sets': swap(s.basket, ['need - have', 'Counter({x: n for x, n in need.items() if x not in have})']),
    'the-extra': swap(s.basket, ['need - have', 'have - need']),
  },
  marks: {
    'last-mark': swap(s.marks, ['marks[name].append(int(mark))', 'marks[name] = [int(mark)]']),
    'by-name': swap(s.marks, ['in marks.items()', 'in sorted(marks.items())']),
  },
}
export default slips
