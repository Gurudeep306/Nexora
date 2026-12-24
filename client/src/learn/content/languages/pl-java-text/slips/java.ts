import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/java'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const RUNS = `int i = 0;
        while (i < s.length()) {
            int j = i;
            while (j < s.length() && s.charAt(j) == s.charAt(i)) j++;
            sb.append(s.charAt(i)).append(j - i);
            i = j;
        }`

const slips: PackSlips = {
  quit: {
    arrows: swap(right.quit, ['line.strip().equalsIgnoreCase("quit")', 'line == "quit"']),
    exact: swap(right.quit, ['line.strip().equalsIgnoreCase("quit")', 'line.equals("quit")']),
  },
  pack: {
    'last-run': swap(right.pack, [
      RUNS,
      `int run = 1;
        for (int i = 1; i < s.length(); i++) {
            if (s.charAt(i) == s.charAt(i - 1)) {
                run++;
            } else {
                sb.append(s.charAt(i - 1)).append(run);
                run = 1;
            }
        }`,
    ]),
    'all-in-all': swap(right.pack, [
      RUNS,
      `for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (s.indexOf(c) == i) sb.append(c).append(s.chars().filter(x -> x == c).count());
        }`,
    ]),
  },
  bill: {
    'name-right': swap(right.bill, ['%-8s', '%8s']),
    'no-width': swap(right.bill, ['%7.2f', '%.2f']),
  },
  'sum-text': {
    digits: swap(right['sum-text'], ['\\\\d+', '\\\\d']),
    'only-first': swap(right['sum-text'], ['while (m.find())', 'if (m.find())']),
  },
}
export default slips
