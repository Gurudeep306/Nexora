import type { PackSolutions } from '../../pack'
import { swap } from '../../swap'
import pack from '../in/java'

/* Each one is the starter with the missing lines written in. */
const starter = (id: string) => (pack.makes[id] as { starter: string }).starter

const solutions: PackSolutions = {
  machine: swap(starter('machine'), ['// your code here\n                default -> System.out.print("");', 'case "add" -> s.push(s.pop() + s.pop());\n                case "mul" -> s.push(s.pop() * s.pop());\n                case "sub" -> {\n                    int right = s.pop();\n                    s.push(s.pop() - right);\n                }\n                case "print" -> System.out.println(s.pop());']),
  'warm-up': swap(starter('warm-up'), ['// your code here', 'int n = calls.merge(name, 1, Integer::sum);\n            total += n <= k ? 10 : 1;']),
  collector: swap(starter('collector'), ['// your code here', 'while (!todo.isEmpty()) {\n            int x = todo.pop();\n            if (alive.add(x)) for (int y : to.get(x)) todo.push(y);\n        }']),
  'young-old': swap(starter('young-old'), ['// your code here', 'if (young.size() == k) {\n                cleared++;\n                for (String x : young) if (Character.isUpperCase(x.charAt(0))) old.add(x);\n                young.clear();\n            }']),
}
export default solutions
