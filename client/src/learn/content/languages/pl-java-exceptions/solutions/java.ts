import type { PackSolutions } from '../../pack'
import { swap } from '../../swap'
import pack from '../in/java'

/* Each one is the starter with the missing lines written in. */
const starter = (id: string) => (pack.makes[id] as { starter: string }).starter

const solutions: PackSolutions = {
  divide: swap(starter('divide'), ['// your code here\n            System.out.println(a + b);', 'try {\n                System.out.println(Integer.parseInt(a) / Integer.parseInt(b));\n            } catch (NumberFormatException e) {\n                System.out.println("not a number");\n            } catch (ArithmeticException e) {\n                System.out.println("by zero");\n            }']),
  account: swap(starter('account'), ['// your code here\n        if (amount < 0) throw new TooLittle(0);', 'if (amount > balance) throw new TooLittle(amount - balance);\n        balance -= amount;']),
  tags: swap(starter('tags'), ['// your code here', 'System.out.print("<" + name + ">");'], ['// and here', 'System.out.print("</" + name + ">");']),
  retry: swap(starter('retry'), ['// your code here\n        return "";', 'for (int i = 1; i <= k; i++) {\n            try {\n                call(in);\n                return "ok at try " + i;\n            } catch (IllegalStateException e) {\n                // the loop goes on\n            }\n        }\n        return "gave up";']),
}
export default solutions
