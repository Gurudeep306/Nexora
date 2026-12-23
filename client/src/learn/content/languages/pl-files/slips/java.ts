import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/java'

/* The known mistakes of each make: the solution with one thing wrong. Only the checker reads this file. */
const slips: PackSlips = {
  save: {
    overwrites: swap(right.save, ['out.write(word + "\\n");', 'Files.writeString(path, word + "\\n");']),
    'one-line': swap(right.save, ['word + "\\n"', 'word']),
    spaces: swap(right.save, ['word + "\\n"', 'word + " "']),
  },
  total: {
    stops: swap(right.total, ['continue', 'break']),
    'counts-blank': swap(right.total, ['                if (line.isEmpty()) continue;\n                items++;', '                items++;\n                if (line.isEmpty()) continue;']),
  },
  sum: {
    'not-closed': swap(right.sum, ['        } finally {\n            close(in);\n        }', '        }'], ['println(totalOf(in));', 'println(totalOf(in));\n            close(in);']),
    partial: swap(right.sum, ['while ((line = in.readLine()) != null) total', 'while ((line = in.readLine()) != null && line.matches("[0-9]+")) total']),
    'too-early': swap(right.sum, ['        try {\n            System.out.println(totalOf(in));', '        String result;\n        try {\n            result = "" + totalOf(in);'], ['System.out.println("bad line");\n        } finally {\n            close(in);\n        }', 'result = "bad line";\n        }\n        close(in);\n        System.out.println(result);']),
    uncaught: swap(right.sum, ['        try {\n            System.out.println(totalOf(in));\n        } catch (NumberFormatException e) {\n            System.out.println("bad line");\n        } finally {\n            close(in);\n        }', '        System.out.println(totalOf(in));\n        close(in);']),
  },
  best: {
    always: swap(right.best, ['if (score > best) ', '']),
    appends: swap(right.best, ['writeString(path, score + "\\n")', 'writeString(path, score + "\\n", java.nio.file.StandardOpenOption.CREATE, java.nio.file.StandardOpenOption.APPEND)']),
    'nothing-saved': swap(right.best, ['best = -1;', 'best = 1000;']),
    'zero-lost': swap(right.best, ['best = -1;', 'best = 0;']),
    'first-run': swap(right.best, ['import java.nio.file.NoSuchFileException;\n', ''], ['        int best;\n        try {\n            best = Integer.parseInt(Files.readString(path).trim());\n        } catch (NoSuchFileException e) {\n            best = -1;                      // lower than any score\n        }', '        int best = Integer.parseInt(Files.readString(path).trim());']),
  },
}
export default slips
