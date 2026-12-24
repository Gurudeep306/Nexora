import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/python'

const slips: PackSlips = {
  lock: {
    'never-locks': swap(s.lock, ['_tries == 3:', '_tries == -1:']),
    'no-restart': swap(s.lock, ['    if number == _code:\n        _tries = 0', '    if number == _code:']),
    'too-soon': swap(s.lock, ['"wrong"', '"locked" if _tries == 3 else "wrong"']),
  },
  clash: {
    'same-module': swap(s.clash, ['elif owner[name] != module:', 'else:']),
    'each-time': swap(s.clash, ['\nfor name in owner:\n    if name in clash:\n        print(name)', '        print(name)\n']),
  },
  newer: {
    'as-text': swap(s.newer, ['    x = [int(part) for part in a.split(".")]\n    y = [int(part) for part in b.split(".")]\n    for i in range(3):\n        if x[i] != y[i]:\n            return x[i] - y[i]\n    return 0', '    return (a > b) - (a < b)']),
    'last-part': swap(s.newer, ['def compare(a, b):', 'def compare(a, b):\n    last = 0'], ['            return x[i] - y[i]\n    return 0', '            last = x[i] - y[i]\n    return last']),
    'no-dots': swap(s.newer, ['    x = [int(part) for part in a.split(".")]\n    y = [int(part) for part in b.split(".")]\n    for i in range(3):\n        if x[i] != y[i]:\n            return x[i] - y[i]\n    return 0', '    return int(a.replace(".", "")) - int(b.replace(".", ""))']),
  },
  'load-order': {
    'itself-first': swap(s['load-order'], ['        return', '        return\n    print(name)\n    loaded.add(name)'], ['        load(other)\n    print(name)\n    loaded.add(name)', '        load(other)']),
    twice: swap(s['load-order'], ['    print(name)\n    loaded.add(name)', '    print(name)']),
    'one-step': swap(s['load-order'], ['load(other)', 'print(other)']),
  },
}
export default slips
