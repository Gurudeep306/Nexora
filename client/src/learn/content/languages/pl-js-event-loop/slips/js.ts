import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/js'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  reminders: {
    called: swap(s.reminders, ['() => console.log(word)', 'console.log(word)']),
    shared: swap(s.reminders, ['for (const line of lines) {\n  const [word, ms]', 'let word, ms;\nfor (const line of lines) {\n  [word, ms]']),
    'at-once': swap(s.reminders, [', Number(ms))', ')']),
  },
  simulate: {
    'one-queue': swap(s.simulate, ['(x[0] === "P" ? P : T).push(x)', 'T.push(x)']),
    'only-once': swap(s.simulate, ['while (P.length > 0 || T.length > 0) {\n  const x = P.length > 0 ? P.shift() : T.shift();', 'let start = true;\nwhile (P.length > 0 || T.length > 0) {\n  if (P.length === 0) start = false;\n  const x = P.length > 0 && (start || T.length === 0) ? P.shift() : T.shift();']),
  },
  portions: {
    'in-one-go': swap(s.portions, ['setTimeout(() => portion(to + 1));', 'portion(to + 1);']),
    beyond: swap(s.portions, ['Math.min(from + size - 1, n)', 'from + size - 1']),
  },
  both: {
    each: swap(s.both, ['if (ready === 2) done(results)', 'done(results)']),
    push: swap(s.both, ['results[place] = value', 'results.push(value)']),
  },
}
export default slips
