import type { PackSolutions } from '../../pack'
import { swap } from '../../swap'
import pack from '../in/java'

/* Each one is the starter with the missing lines written in. */
const starter = (id: string) => (pack.makes[id] as { starter: string }).starter
const HERE = '        // your code here\n'

const solutions: PackSolutions = {
  'stay-sorted': swap(starter('stay-sorted'), ['            // find the place, put x there\n', '            int i = 0;\n            while (i < xs.size() && xs.get(i) < x) i++;\n            xs.add(i, x);\n']),
  'after-stop': swap(starter('after-stop'), [HERE, '        ListIterator<String> it = xs.listIterator();\n        while (it.hasNext()) {\n            if (it.next().equals("stop")) it.add("wait");\n        }\n']),
  'no-minus': swap(starter('no-minus'), [HERE, '        xs.removeIf(x -> x < 0);\n']),
  rotate: swap(starter('rotate'), [HERE, '        List<Integer> head = new ArrayList<>(xs.subList(0, k));\n        xs.subList(0, k).clear();\n        xs.addAll(head);\n']),
}
export default solutions
