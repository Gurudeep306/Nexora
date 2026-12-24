import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/java'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  lift: {
    cellar: swap(right.lift, ['if (floor > 0) floor--;', 'floor--;']),
    'own-variable': swap(right.lift, ['        floor++;', '        int floor = 0;\n        floor++;'], ['if (floor > 0) floor--;', 'int floor = 0;\n        floor--;']),
  },
  rectangle: {
    'half-born': swap(right.rectangle, ['this(side, side);', 'width = side;']),
    'one-wide': swap(right.rectangle, ['this(side, side);', 'this(side, 1);']),
  },
  account: {
    'minus-pays': swap(right.account, ['x <= 0 || ', '']),
    'to-the-last': swap(right.account, ['x > balance', 'x >= balance']),
  },
  tickets: {
    'all-one': swap(right.tickets, ['private static int made', 'private int made']),
    'all-last': swap(right.tickets, ['    int no;', '    static int no;'], ['t.no + " "', 'Ticket.no + " "'], ['no = ++made;', 'no = ++made;']),
  },
}
export default slips
