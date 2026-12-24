import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/js'

/* The known mistakes of each make: the solution with one thing wrong. Only the checker reads this file. */
const slips: PackSlips = {
  save: {
    overwrites: swap(right.save, ['appendFileSync', 'writeFileSync']),
    'one-line': swap(right.save, ['word + "\\n"', 'word']),
    spaces: swap(right.save, ['word + "\\n"', 'word + " "']),
  },
  total: {
    stops: swap(right.total, ['continue', 'break']),
    'counts-blank': swap(right.total, ['  if (line === "") continue;\n  items++;', '  items++;\n  if (line === "") continue;']),
  },
  sum: {
    'not-closed': swap(right.sum, ['} finally {\n  close(f);\n}', '}'], ['  console.log(totalOf(f));', '  console.log(totalOf(f));\n  close(f);']),
    partial: swap(right.sum, ['throw new Error("no number")', 'break']),
    'too-early': swap(right.sum, ['try {\n  console.log(totalOf(f));', 'let result;\ntry {\n  result = totalOf(f);'], ['console.log("bad line");\n} finally {\n  close(f);\n}', 'result = "bad line";\n}\nclose(f);\nconsole.log(result);']),
    uncaught: swap(right.sum, ['try {\n  console.log(totalOf(f));\n} catch {\n  console.log("bad line");\n} finally {\n  close(f);\n}', 'console.log(totalOf(f));\nclose(f);']),
  },
  best: {
    always: swap(right.best, ['if (score > best) ', '']),
    appends: swap(right.best, ['best) fs.writeFileSync', 'best) fs.appendFileSync']),
    'nothing-saved': swap(right.best, ['best = -1;', 'best = 1000;']),
    'zero-lost': swap(right.best, ['best = -1;', 'best = 0;']),
    'as-text': swap(right.best, ['Number(line)', 'line'], ['Number(fs.readFileSync("best.txt", "utf8"))', 'fs.readFileSync("best.txt", "utf8").trim()'], ['best = -1;', 'best = "";']),
    'first-run': swap(right.best, ['let best = -1;                  // lower than any score\ntry {\n  best = Number(fs.readFileSync("best.txt", "utf8"));\n} catch (e) {\n  if (e.code !== "ENOENT") throw e;\n}', 'const best = Number(fs.readFileSync("best.txt", "utf8"));']),
  },
}
export default slips
