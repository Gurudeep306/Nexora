import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/python'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  account: {
    'below-zero': swap(s.account, ['        if n > self.balance:\n            return False\n        self.balance -= n\n        return True', '        self.balance -= n\n        return self.balance >= 0']),
    'not-all': swap(s.account, ['n > self.balance', 'n >= self.balance']),
  },
  tickets: {
    'own-count': swap(s.tickets, ['Ticket.made += 1', 'self.made += 1'], ['self.number = Ticket.made', 'self.number = self.made']),
    'from-zero': swap(s.tickets, ['        Ticket.made += 1\n        self.number = Ticket.made', '        self.number = Ticket.made\n        Ticket.made += 1']),
  },
  clock: {
    'past-midnight': swap(s.clock, [' % 1440', '']),
    'one-digit': swap(s.clock, ['{self.m:02d}', '{self.m}']),
    'changes-itself': swap(s.clock, ['return Time(total // 60, total % 60)', 'self.h, self.m = total // 60, total % 60\n        return self']),
  },
  lock: {
    'never-back': swap(s.lock, ['            self._wrong = 0\n            return "open"', '            return "open"']),
    'opens-again': swap(s.lock, ['        if self._wrong >= 3:\n            return "blocked"\n', ''], ['            return "open"\n', '            return "open"\n        if self._wrong >= 3:\n            return "blocked"\n']),
  },
}
export default slips
