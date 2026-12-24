import type { PackBreak } from './pack'
import { swap } from './swap'

/*
 * What the programs of the Go track share: the frame around main, reading
 * numbers, and a mistake written as a program with one piece changed.
 */

const imports = (uses: string[]) => {
  const all = [...new Set([...uses, 'fmt'])].sort()
  return all.length === 1 ? 'import "fmt"' : `import (\n${all.map((u) => `\t"${u}"\n`).join('')})`
}
/** For `swap`: the same program with other imports (fmt is always there). */
export const goImports = (from: string[], to: string[]): [string, string] => [imports(from), imports(to)]

/** A whole program: its imports (fmt is always there), what stands above main, and the lines of main. */
export function goMain(uses: string[], body: string, above = ''): string {
  return `package main\n\n${imports(uses)}\n\n${above ? `${above.trimEnd()}\n\n` : ''}func main() {\n${body}}\n`
}
/** The same program, open at the end: the part that stands before the lines to arrange. */
export const goOpen = (uses: string[], body = '', above = '') => goMain(uses, body, above).slice(0, -2).trimEnd()

/** Reads whole numbers into xs until the input ends. */
export const GO_NUMS = '\txs := []int{}\n\tfor x := 0; ; {\n\t\tif _, err := fmt.Scan(&x); err != nil {\n\t\t\tbreak\n\t\t}\n\t\txs = append(xs, x)\n\t}\n'
/** Reads words into ws until the input ends. */
export const GO_WORDS = '\tws := []string{}\n\tfor w := ""; ; {\n\t\tif _, err := fmt.Scan(&w); err != nil {\n\t\t\tbreak\n\t\t}\n\t\tws = append(ws, w)\n\t}\n'
/** For the part above main: reads one line of values of any type. Needs bufio, os and strings. */
export const GO_LINE = `var in = bufio.NewScanner(os.Stdin)

// line reads the values of one line of input.
func line[T any]() []T {
	xs := []T{}
	in.Scan()
	for _, w := range strings.Fields(in.Text()) {
		var x T
		fmt.Sscan(w, &x)
		xs = append(xs, x)
	}
	return xs
}`
/** Where a task's own lines go. */
export const GO_TODO = '\n\t// your code here\n'

/** The number of the one line of a program that holds this text. */
export function lineOf(code: string, text: string): number {
  const hits = code.split('\n').flatMap((l, i) => (l.includes(text) ? [i + 1] : []))
  if (hits.length !== 1) throw new Error(`lineOf: ${JSON.stringify(text)} is on ${hits.length} lines, not on one`)
  return hits[0]
}

/** A mistake and its repair: `at` is text on the wrong line (or lines), `fix` the pieces that change. */
export function goMistake({ at, fix, ...m }: Omit<PackBreak, 'line' | 'fix'> & { at: string | string[]; fix: [from: string, to: string][] }): PackBreak {
  const lines = [at].flat().map((t) => lineOf(m.code, t))
  return { ...m, line: lines.length === 1 ? lines[0] : lines, fix: swap(m.code, ...fix) }
}

/** What Go adds after the message of a panic. */
export const GO_TRACE = '\n\ngoroutine 1 [running]:\nmain.main()\nexit status 2\n'
