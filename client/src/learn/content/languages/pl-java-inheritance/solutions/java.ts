import type { PackSolutions } from '../../pack'
import { swap } from '../../swap'
import pack from '../in/java'

/* Each one is the starter with the missing lines written in. */
const starter = (id: string) => (pack.makes[id] as { starter: string }).starter
const price = (value: string) => `\n    @Override\n    int price() {\n        return ${value};\n    }`

const solutions: PackSolutions = {
  savings: swap(starter('savings'), ['        super(0);\n        this.percent = percent;\n        // your code here', '        super(start);\n        this.percent = percent;'], ['// and here', 'add(balance() * percent / 100);']),
  tickets: swap(starter('tickets'), ['    // your code here', price('super.price() / 2')], ['    // and here', price('super.price() - 30')]),
  different: swap(starter('different'), ['    // your code here', '    @Override\n    public boolean equals(Object o) {\n        return o instanceof Point p && x == p.x && y == p.y;\n    }']),
  mixed: swap(starter('mixed'), ['// your code here', 'if (x instanceof Integer n) sum += n;\n            else if (x instanceof String s) letters += s.length();']),
}
export default solutions
