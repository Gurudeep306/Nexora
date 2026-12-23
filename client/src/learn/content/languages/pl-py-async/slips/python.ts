import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/python'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  finish: {
    'one-by-one': swap(s.finish, ['    await asyncio.gather(*jobs)\n', '    for j in jobs:\n        await j\n']),
    'too-early': swap(s.finish, ['    await asyncio.gather(*jobs)\n    print("all done")\n', '    print("all done")\n    await asyncio.gather(*jobs)\n']),
  },
  limited: {
    'no-gate': swap(s.limited, ['polite(i) for i', 'load(i) for i']),
    'one-only': swap(s.limited, ['await asyncio.gather(*[polite(i) for i in range(n)])', '[await polite(i) for i in range(n)]']),
  },
  bank: {
    'no-lock': swap(s.bank, ['with lock:', 'if True:']),
    late: swap(s.bank, ['            seats -= 1\n            sold += 1\n', '']),
  },
  chunks: {
    'lost-rest': swap(s.chunks, [' + (i < rest)', '']),
    'all-last': swap(s.chunks, ['start + size + (i < rest)', 'start + size if i < k - 1 else n']),
  },
}
export default slips
