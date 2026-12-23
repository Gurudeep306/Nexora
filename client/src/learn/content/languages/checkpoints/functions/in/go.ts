import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'go',
  starter: prog`
package main

import "fmt"

func energy(units int) int {
	return 0
}

func main() {
	var units int
	fmt.Scan(&units)

	fmt.Printf("Energy: %d\n", energy(units))
}
`,
  idioms: {
    energy: 'With a `return` in every case, no `else` is needed.',
    total: 'The functions work things out, and `main` reads and prints.',
    late: 'Two parts are enough: the simplest case, and one month plus the rest.',
    offer: '`first func(int) int` reads from left to right: a function from `int` to `int`.',
    tiles: 'Go swaps two values in one line: `a, b = b, a%b`. A loop with it does the same.',
    repair: 'A slice shares its items with the caller, so changing `xs[i]` is enough.',
  },
  tasks: {
    tiles: { starter: prog`
package main

import "fmt"

func main() {
	var w, h int
	fmt.Scan(&w, &h)

	fmt.Println(w, h)
}
` },
    repair: { starter: prog`
package main

import "fmt"

func main() {
	readings := []int{}
	var x int
	for {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		readings = append(readings, x)
	}

	for _, x := range readings {
		fmt.Print(x, " ")
	}
	fmt.Println()
}
` },
  },
  questions: {
    inner: { top: 'func twice(n int) int { return n * 2 }\nfunc more(n int) int  { return n + 1 }', code: 'fmt.Println({=f}({=g}({=n})))' },
    fresh: { top: 'func add(n int) int {\n\ttotal := 0\n\ttotal += n\n\treturn total\n}', code: 'add({=a})\nfmt.Println(add({=b}))' },
    steps: { top: 'func f(n int) int {\n\tif n == 0 {\n\t\treturn 0\n\t}\n\treturn n + f(n-2)\n}', code: 'fmt.Println(f({=n}))' },
    lost: { top: 'func addTax(p int) int { return p + 18 }', code: 'price := {=p}\naddTax(price)\nfmt.Println(price)', line: 4, fix: 'price = addTax(price)', why: 'The function hands the new price back, but nobody keeps it. `price` is still {=p}.' },
    twice: { top: 'func doubleIt(n int) int { return n * 2 }\n\nfunc again(f func(int) int, n int) int {\n\treturn f(f(n))\n}', code: 'fmt.Println(again(doubleIt, {=n}))' },
    leave: { top: 'func size(n int) int {\n\tif n > 10 {\n\t\treturn 1\n\t}\n\tif n > 5 {\n\t\treturn 2\n\t}\n\treturn 3\n}', code: 'fmt.Println(size({=a}) + size({=b}))' },
    shared: { top: 'func fix(xs []int) { xs[0] = {=k} }', code: 'nums := []int{{=a}, {=b}}\nfix(nums)\nfmt.Println(nums[0] + nums[1])' },
    end: { top: 'func upTo(n int) int {\n\tif n == 0 {\n\t\treturn 1\n\t}\n\treturn n + upTo(n-1)\n}', code: 'fmt.Println(upTo({=n}))', line: 3, fix: '\t\treturn 0', why: 'The last call adds a 1 that belongs to nobody. The sum of no numbers is 0.' },
    'same-name': { top: 'func twice(x int) int { return x * 2 }', code: 'x := {=x}\nfmt.Println(twice({=a}) + x)' },
    counters: { top: 'func newCounter() func() int {\n\tcount := 0\n\treturn func() int {\n\t\tcount += {=k}\n\t\treturn count\n\t}\n}', code: 'a := newCounter()\nb := newCounter()\na()\na()\nfmt.Println(a(), b())' },
  },
}
export default pack
