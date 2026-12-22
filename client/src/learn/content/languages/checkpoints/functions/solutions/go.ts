import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'

const MAIN = 'func main() {\n'
/** More lines at the end of `main`. */
const more = (code: string, lines: string) => code.replace(/}\n$/, () => lines + '}\n')
const energy = prog`
package main

import "fmt"

func energy(units int) int {
	if units <= 100 {
		return units * 3
	}
	if units <= 300 {
		return 300 + (units-100)*5
	}
	return 1300 + (units-300)*8
}

func main() {
	var units int
	fmt.Scan(&units)

	fmt.Printf("Energy: %d\n", energy(units))
}
`
const total = more(
  swap(energy, [MAIN, `func fixed(kind string) int {
	if kind == "shop" {
		return 120
	}
	return 50
}

${MAIN}`], ['	var units int\n	fmt.Scan(&units)', '	var units int\n	var kind string\n	fmt.Scan(&units, &kind)']),
  String.raw`	total := energy(units) + fixed(kind)
	fmt.Printf("Fixed: %d\n", fixed(kind))
	fmt.Printf("Total: %d\n", total)
`,
)
const late = more(
  swap(total, [MAIN, `func late(amount, months int) int {
	if months == 0 {
		return amount
	}
	return late(amount+amount*2/100, months-1)
}

${MAIN}`], ['var units int', 'var units, months int'], ['&units, &kind)', '&units, &kind, &months)']),
  String.raw`	amount := late(total, months)
	fmt.Printf("After %d months: %d\n", months, amount)
`,
)
const offer = more(
  swap(late, [MAIN, `func hundredOff(amount int) int { return amount - 100 }

func tenthOff(amount int) int { return amount - amount/10 }

func cheaper(amount int, first, second func(int) int) int {
	return min(first(amount), second(amount))
}

${MAIN}`]),
  String.raw`	fmt.Printf("To pay: %d\n", cheaper(amount, hundredOff, tenthOff))
`,
)

const solutions: PackSolutions = {
  energy,
  total,
  late,
  offer,
  tiles: prog`
package main

import "fmt"

func tile(a, b int) int {
	if b == 0 {
		return a
	}
	return tile(b, a%b)
}

func main() {
	var w, h int
	fmt.Scan(&w, &h)

	fmt.Println(tile(w, h))
}
`,
  repair: prog`
package main

import "fmt"

func repair(xs []int) {
	for i := 1; i < len(xs); i++ {
		if xs[i] == -1 {
			xs[i] = xs[i-1]
		}
	}
}

func main() {
	readings := []int{}
	var x int
	for {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		readings = append(readings, x)
	}

	repair(readings)
	for _, x := range readings {
		fmt.Print(x, " ")
	}
	fmt.Println()
}
`,
}
export default solutions
