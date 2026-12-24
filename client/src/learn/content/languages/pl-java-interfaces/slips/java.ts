import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/java'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  shapes: {
    around: swap(right.shapes, ['side * side', '4 * side'], ['width * height', '2 * (width + height)']),
    'one-kind': swap(right.shapes, ['return side * side;', 'return 0;']),
  },
  'price-list': {
    'how-many': swap(right['price-list'], ['sum += price(item)', 'sum++']),
    'only-last': swap(right['price-list'], ['sum += price(item)', 'sum = price(item)']),
  },
  drinks: {
    'whole-plan': swap(right.drinks, ['    @Override\n    void add() {\n        System.out.println("add tea leaves");\n    }', '    @Override\n    void make() {\n        add();\n    }\n\n    @Override\n    void add() {\n        System.out.println("add tea leaves");\n    }'], ['    @Override\n    void add() {\n        System.out.println("add coffee");\n    }', '    @Override\n    void make() {\n        add();\n    }\n\n    @Override\n    void add() {\n        System.out.println("add coffee");\n    }']),
    'mixed-up': swap(right.drinks, ['new Tea() : new Coffee()', 'new Coffee() : new Tea()']),
  },
  rules: {
    either: swap(right.rules, ['&&', '||']),
    'only-other': swap(right.rules, ['ok(x) && other.ok(x)', 'other.ok(x)']),
  },
}
export default slips
