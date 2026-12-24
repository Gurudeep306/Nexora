import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/java'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  primes: {
    'only-last': swap(right.primes, ['results.add(pool', 'results.clear();\n                results.add(pool']),
    backwards: swap(right.primes, ['results.add(pool', 'results.add(0, pool']),
  },
  simulate: {
    'never-lost': swap(right.simulate, ['count = has[t];', 'count++;']),
    'one-copy': swap(right.simulate, ['has[t] = count;', 'has[0] = count;'], ['has[t]++;', 'has[0]++;'], ['count = has[t];', 'count = has[0];']),
  },
  'last-money': {
    'no-lock': swap(right['last-money'], ['synchronized (lock)', 'synchronized (new Object())']),
    'not-the-last': swap(right['last-money'], ['balance < amount', 'balance <= amount']),
  },
  'fetch-all': {
    'one-by-one': swap(right['fetch-all'], ['try (var ex = Executors.newVirtualThreadPerTaskExecutor()) {\n            for (int i = 1; i <= n; i++) {\n                int shop = i;\n                prices.add(ex.submit(() -> fetch(shop)));\n            }\n        }', 'for (int i = 1; i <= n; i++) sum += fetch(i);']),
    'last-missing': swap(right['fetch-all'], ['i <= n', 'i < n']),
  },
}
export default slips
