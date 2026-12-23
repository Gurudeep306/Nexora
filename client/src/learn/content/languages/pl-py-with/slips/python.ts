import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/python'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  undo: {
    never: swap(s.undo, ['            self.account.balance = self.old\n', '            pass\n']),
    always: swap(s.undo, ['        if kind is not None:\n            self.account.balance = self.old', '        self.account.balance = self.old']),
    swallows: swap(s.undo, ['            self.account.balance = self.old', '            self.account.balance = self.old\n        return True']),
  },
  report: {
    'stops-all': swap(s.report, ['return kind in (ValueError, ZeroDivisionError)', 'return True']),
    'always-ok': swap(s.report, ['print(f"{self.name}: failed ({kind.__name__})")', 'print(f"{self.name}: ok")']),
  },
  indent: {
    'no-finally': swap(s.indent, ['    try:\n        yield\n    finally:\n        depth -= 1', '    yield\n    depth -= 1']),
    'never-back': swap(s.indent, ['    try:\n        yield\n    finally:\n        depth -= 1', '    yield']),
  },
}
export default slips
