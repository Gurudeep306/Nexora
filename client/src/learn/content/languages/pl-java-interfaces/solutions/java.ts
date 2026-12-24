import type { PackSolutions } from '../../pack'
import { swap } from '../../swap'
import pack from '../in/java'

/* Each one is the starter with the missing lines written in. */
const starter = (id: string) => (pack.makes[id] as { starter: string }).starter

const solutions: PackSolutions = {
  shapes: swap(starter('shapes'), ['return 0;    // your code here', 'return side * side;'], ['return 0;    // and here', 'return width * height;']),
  'price-list': swap(starter('price-list'), ['// your code here\n        return 0;', 'int sum = 0;\n        for (String item : items) sum += price(item);\n        return sum;']),
  drinks: swap(starter('drinks'), ['// your code here', 'System.out.println("add tea leaves");'], ['// and here', 'System.out.println("add coffee");']),
  rules: swap(starter('rules'), ['// your code here\n        return this;', 'return x -> ok(x) && other.ok(x);']),
}
export default solutions
