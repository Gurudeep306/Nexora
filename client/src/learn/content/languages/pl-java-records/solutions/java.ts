import type { PackSolutions } from '../../pack'
import { swap } from '../../swap'
import pack from '../in/java'

/* Each one is the starter with the missing lines written in. */
const starter = (id: string) => (pack.makes[id] as { starter: string }).starter

const solutions: PackSolutions = {
  money: swap(starter('money'), ['// your code here\n        return this;', 'int all = 100 * (rupees + other.rupees) + paise + other.paise;\n        return new Money(all / 100, all % 100);']),
  fractions: swap(starter('fractions'), ['// your code here', 'Fraction {\n        int g = gcd(top, bottom);\n        top /= g;\n        bottom /= g;\n    }']),
  operators: swap(starter('operators'), ['// your code here\n        return 0;', 'return switch (this) {\n            case PLUS -> a + b;\n            case MINUS -> a - b;\n            case TIMES -> a * b;\n        };']),
  evaluate: swap(starter('evaluate'), ['// your code here\n        return 0;', 'return switch (e) {\n            case Num n -> n.value();\n            case Add(Expr l, Expr r) -> eval(l) + eval(r);\n            case Mul(Expr l, Expr r) -> eval(l) * eval(r);\n        };']),
}
export default solutions
