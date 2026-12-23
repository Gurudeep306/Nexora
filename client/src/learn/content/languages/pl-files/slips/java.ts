import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/java'

/* The known mistakes of each make: the solution with one thing wrong. Only the checker reads this file. */
const slips: PackSlips = {
  save: {
    overwrites: swap(right.save, ['out.write(word + "\\n");', 'Files.writeString(path, word + "\\n");']),
    'one-line': swap(right.save, ['word + "\\n"', 'word']),
  },
  total: {
    stops: swap(right.total, ['continue', 'break']),
    'counts-blank': swap(right.total, ['                if (line.isEmpty()) continue;\n                items++;', '                items++;\n                if (line.isEmpty()) continue;']),
  },
  sum: {
    'not-closed': swap(right.sum, ['        } finally {\n            close(in);\n        }', '        }'], ['println(totalOf(in));', 'println(totalOf(in));\n            close(in);']),
    partial: swap(right.sum, ['while ((line = in.readLine()) != null) total', 'while ((line = in.readLine()) != null && line.matches("[0-9]+")) total']),
  },
  best: {
    always: swap(right.best, ['if (score > best) ', '']),
    appends: swap(right.best, ['writeString(path, score + "\\n")', 'writeString(path, score + "\\n", java.nio.file.StandardOpenOption.CREATE, java.nio.file.StandardOpenOption.APPEND)']),
  },
}
export default slips
