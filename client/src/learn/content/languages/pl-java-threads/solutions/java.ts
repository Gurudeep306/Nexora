import type { PackSolutions } from '../../pack'
import { swap } from '../../swap'
import pack from '../in/java'

/* Each one is the starter with the missing lines written in. */
const starter = (id: string) => (pack.makes[id] as { starter: string }).starter

const solutions: PackSolutions = {
  primes: swap(starter('primes'), ['// your code here\n                if (n < 0) pool.shutdown();', 'results.add(pool.submit(() -> primes(n)));']),
  simulate: swap(starter('simulate'), ['// your code here\n            moves[t]++;', 'switch (moves[t]++ % 3) {\n                case 0 -> has[t] = count;\n                case 1 -> has[t]++;\n                default -> count = has[t];\n            }']),
  'last-money': swap(starter('last-money'), ['// your code here\n        return false;', 'synchronized (lock) {\n            if (balance < amount) return false;\n            slow();\n            balance -= amount;\n            return true;\n        }']),
  'fetch-all': swap(starter('fetch-all'), ['// your code here', 'try (var ex = Executors.newVirtualThreadPerTaskExecutor()) {\n            for (int i = 1; i <= n; i++) {\n                int shop = i;\n                prices.add(ex.submit(() -> fetch(shop)));\n            }\n        }']),
}
export default solutions
