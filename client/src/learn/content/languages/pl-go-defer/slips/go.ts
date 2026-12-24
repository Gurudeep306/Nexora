import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/go'

const CATCH = `	defer func() {
		if r := recover(); r != nil {
			fmt.Println("failed:", r)
		}
	}()
`

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  tags: {
    'same-order': swap(right.tags, ['	for w := ""', '	ws := []string{}\n	for w := ""'], ['		defer fmt.Printf("</%s>\\n", w)\n	}\n', '		ws = append(ws, w)\n	}\n	for _, w := range ws {\n		fmt.Printf("</%s>\\n", w)\n	}\n']),
    'at-once': swap(right.tags, ['defer fmt.Printf', 'fmt.Printf']),
  },
  report: {
    'too-early': swap(right.report, ['defer func() { fmt.Println("read", n) }()', 'defer fmt.Println("read", n)']),
    'one-way': swap(right.report, ['	defer func() { fmt.Println("read", n) }()\n', ''], ['	return total\n', '	fmt.Println("read", n)\n	return total\n']),
  },
  at: {
    below: swap(right.at, ['i < 0 || i >= len(xs)', 'i >= len(xs)']),
    'one-off': swap(right.at, ['i >= len(xs)', 'i > len(xs)']),
  },
  jobs: {
    'stops-at-first': swap(right.jobs, [CATCH, ''], ['func main() {\n', `func main() {\n${CATCH}`]),
    'zero-as-well': swap(right.jobs, ['func run(n int) {', 'func run(n int) int {'], ['	fmt.Println(job(n))\n', '	return job(n)\n'], ['		run(n)\n', '		fmt.Println(run(n))\n']),
  },
}
export default slips
