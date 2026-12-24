import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/java'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  savings: {
    simple: swap(right.savings, ['    private final int percent;', '    private final int percent;\n    private final int start;'], ['        this.percent = percent;', '        this.percent = percent;\n        this.start = start;'], ['add(balance() * percent', 'add(start * percent']),
    'only-interest': swap(right.savings, ['add(balance() * percent / 100);', 'add(balance() * percent / 100 - balance());']),
  },
  tickets: {
    'full-price': swap(right.tickets, ['    @Override\n    int price() {\n        return super.price() / 2;', '    int childPrice() {\n        return super.price() / 2;'], ['    @Override\n    int price() {\n        return super.price() - 30;', '    int seniorPrice() {\n        return super.price() - 30;']),
    percent: swap(right.tickets, ['super.price() - 30', 'super.price() * 70 / 100']),
  },
  different: {
    'own-equals': swap(right.different, ['    @Override\n    public boolean equals(Object o) {\n        return o instanceof Point p && x', '    public boolean equals(Point p) {\n        return x']),
    'x-only': swap(right.different, [' && y == p.y', '']),
  },
  mixed: {
    counted: swap(right.mixed, ['sum += n', 'sum++'], ['letters += s.length()', 'letters++']),
    'as-text': swap(right.mixed, ['if (x instanceof Integer n) sum += n;\n            else if (x instanceof String s) letters += s.length();', 'letters += x.toString().length();']),
  },
}
export default slips
