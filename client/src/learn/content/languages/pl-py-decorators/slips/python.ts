import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/python'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  register: {
    'one-only': swap(s.register, ['commands[f.__name__] = f', 'commands["f"] = f'], ['commands.get(name)', 'commands.get("f")']),
    silent: swap(s.register, ['    else:\n        print("unknown")\n', '']),
    'no-return': swap(s.register, ['    return f\n', '']),
  },
  cache: {
    fresh: swap(s.cache, ['    seen = {}\n\n', ''], ['        if args not in seen', '        seen = {}\n        if args not in seen']),
    'one-key': swap(s.cache, ['if args not in seen', 'if 0 not in seen'], ['seen[args] = f(*args)', 'seen[0] = f(*args)'], ['return seen[args]', 'return seen[0]']),
    zero: swap(s.cache, ['if args not in seen', 'if not seen.get(args)']),
  },
  retry: {
    'one-more': swap(s.retry, ['range(times)', 'range(times + 1)'], ['i == times - 1', 'i == times']),
    swallows: swap(s.retry, ['                    if i == times - 1:\n                        raise\n', '                    pass\n']),
  },
  limit: {
    'too-late': swap(s.limit, ['wrapper.calls >= n', 'wrapper.calls > n']),
    together: swap(s.limit, ['def limit(n):', 'count = {"calls": 0}\n\ndef limit(n):'], ['wrapper.calls >= n', 'count["calls"] >= n'], ['wrapper.calls += 1', 'count["calls"] += 1'], ['        wrapper.calls = 0\n', '']),
  },
}
export default slips
