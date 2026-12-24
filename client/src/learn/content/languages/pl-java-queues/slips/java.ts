import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/java'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  counter: {
    newest: swap(right.counter, ['line.offer(word)', 'line.push(word)']),
    'null-name': swap(right.counter, ['who == null ? "nobody" : who', 'who']),
  },
  brackets: {
    'only-counting': swap(right.brackets, [
      `Deque<Character> wait = new ArrayDeque<>();
        for (char c : line.toCharArray()) {
            if (c == '(') wait.push(')');
            else if (c == '[') wait.push(']');
            else if (c == '{') wait.push('}');
            else if (wait.isEmpty() || wait.pop() != c) ok = false;
        }
        if (!wait.isEmpty()) ok = false;`,
      `int open = 0;
        for (char c : line.toCharArray()) {
            open += "([{".indexOf(c) >= 0 ? 1 : -1;
            if (open < 0) ok = false;
        }
        if (open != 0) ok = false;`,
    ]),
    'left-open': swap(right.brackets, ['        if (!wait.isEmpty()) ok = false;\n', '']),
  },
  ropes: {
    longest: swap(right.ropes, ['new PriorityQueue<>()', 'new PriorityQueue<>(Comparator.reverseOrder())']),
    'not-back': swap(right.ropes, ['            ropes.offer(both);\n', '']),
    'same-rope': swap(right.ropes, ['int total = 0;', 'int total = 0;\n        int rope = ropes.poll();'], ['ropes.size() > 1', '!ropes.isEmpty()'], ['int both = ropes.poll() + ropes.poll();\n            total += both;\n            ropes.offer(both);', 'rope += ropes.poll();\n            total += rope;']),
  },
  'k-largest': {
    smallest: swap(right['k-largest'], ['new PriorityQueue<>()', 'new PriorityQueue<>(Comparator.reverseOrder())']),
    'one-less': swap(right['k-largest'], ['best.size() > k', 'best.size() >= k']),
  },
}
export default slips
