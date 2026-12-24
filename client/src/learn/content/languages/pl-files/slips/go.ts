import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/go'

/* The known mistakes of each make: the solution with one thing wrong. Only the checker reads this file. */
const slips: PackSlips = {
  save: {
    overwrites: swap(right.save, ['\t\tfmt.Fprintln(f, word)', '\t\tf, _ = os.Create("list.txt")\n\t\tfmt.Fprintln(f, word)']),
    'one-line': swap(right.save, ['Fprintln(f, word)', 'Fprint(f, word)']),
    spaces: swap(right.save, ['Fprintln(f, word)', 'Fprint(f, word, " ")']),
  },
  total: {
    stops: swap(right.total, ['continue', 'break']),
    'counts-blank': swap(right.total, ['\t\t\tcontinue', '\t\t\titems++\n\t\t\tcontinue']),
  },
  sum: {
    'not-closed': swap(right.sum, ['\tdefer closeFile(f)\n', ''], ['\tfmt.Println(total)\n', '\tfmt.Println(total)\n\tcloseFile(f)\n']),
    partial: swap(right.sum, ['return 0, err', 'break']),
    'too-early': swap(right.sum, ['defer closeFile(f)\n\ttotal, err := totalOf(f)', 'total, err := totalOf(f)\n\tcloseFile(f)']),
  },
  best: {
    always: swap(right.best, ['score > best', 'score >= 0']),
    appends: swap(right.best, ['os.WriteFile("best.txt", []byte(fmt.Sprintln(score)), 0o644)', 'f, _ := os.OpenFile("best.txt", os.O_APPEND|os.O_CREATE|os.O_WRONLY, 0o644)\n\t\tfmt.Fprintln(f, score)\n\t\tf.Close()']),
    'nothing-saved': swap(right.best, ['best := -1', 'best := 1000']),
    'zero-lost': swap(right.best, ['best := -1', 'best := 0']),
  },
}
export default slips
