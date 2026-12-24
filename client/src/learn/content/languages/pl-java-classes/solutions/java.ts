import type { PackSolutions } from '../../pack'
import { swap } from '../../swap'
import pack from '../in/java'

/* Each one is the starter with the missing lines written in. */
const starter = (id: string) => (pack.makes[id] as { starter: string }).starter

const solutions: PackSolutions = {
  lift: swap(starter('lift'), ['// your code here', 'floor++;'], ['// and here', 'if (floor > 0) floor--;']),
  rectangle: swap(starter('rectangle'), ['// your code here', 'this.width = width;\n        this.height = height;'], ['// and here', 'this(side, side);']),
  account: swap(starter('account'), ['// your code here', 'if (x <= 0 || x > balance) return false;\n        balance -= x;']),
  tickets: swap(starter('tickets'), ['// your code here', 'private static int made = 0;'], ['// and here', 'no = ++made;']),
}
export default solutions
