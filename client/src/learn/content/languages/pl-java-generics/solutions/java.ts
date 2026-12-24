import type { PackSolutions } from '../../pack'
import { swap } from '../../swap'
import pack from '../in/java'

/* Each one is the starter with the missing lines written in. */
const starter = (id: string) => (pack.makes[id] as { starter: string }).starter

const solutions: PackSolutions = {
  reversed: swap(starter('reversed'), ['// your code here\n        return xs;', 'List<T> out = new ArrayList<>();\n        for (int i = xs.size() - 1; i >= 0; i--) out.add(xs.get(i));\n        return out;']),
  clamp: swap(starter('clamp'), ['// your code here', 'if (x.compareTo(low) < 0) return low;\n        if (x.compareTo(high) > 0) return high;']),
  longest: swap(starter('longest'), ['// your code here\n        return 0;', 'double best = xs.get(0).doubleValue();\n        for (Number x : xs) best = Math.max(best, x.doubleValue());\n        return best;']),
  only: swap(starter('only'), ['// your code here', 'for (Object x : things) {\n            if (type.isInstance(x)) out.add(type.cast(x));\n        }']),
}
export default solutions
