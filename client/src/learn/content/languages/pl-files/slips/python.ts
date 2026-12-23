import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/python'

/* The known mistakes of each make: the solution with one thing wrong. Only the checker reads this file. */
const slips: PackSlips = {
  save: {
    overwrites: swap(right.save, ['with open("list.txt", "w") as f:\n    for word in words:\n        f.write', 'for word in words:\n    with open("list.txt", "w") as f:\n        f.write']),
    'one-line': swap(right.save, ['word + "\\n"', 'word']),
  },
  total: {
    stops: swap(right.total, ['continue', 'break']),
    'counts-blank': swap(right.total, ['            continue\n        items += 1', '            items += 1\n            continue\n        items += 1']),
  },
  sum: {
    'not-closed': swap(right.sum, ['finally:\n    close(f)', 'else:\n    close(f)']),
    partial: swap(right.sum, ['        total += int(line)      # ValueError if it is no number', '        try:\n            total += int(line)\n        except ValueError:\n            break']),
  },
  best: {
    always: swap(right.best, ['score > best', 'score >= 0']),
    appends: swap(right.best, ['        f.write(old + "\\n")\n\ntry', '        f.write(old + "\\n")\n\nmode = "a"\ntry'], ['    with open("best.txt", "w") as f:\n        f.write(str', '    with open("best.txt", mode) as f:\n        f.write(str']),
  },
}
export default slips
