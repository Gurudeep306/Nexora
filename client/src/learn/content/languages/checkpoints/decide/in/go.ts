import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'go',
  starter: prog`
package main

import "fmt"

func main() {
	var secret, guess int
	fmt.Scan(&secret, &guess)

	fmt.Println(guess)
}
`,
  idioms: {
    answer: 'One chain: `if`, `else if`, `else`. The last case needs no question.',
    again: '`for` is Go’s only loop: `for !found { … }` repeats like a `while`.',
    seven: 'Go has no small choice inside a line. Set `word` first, and change it with an `if`.',
    close: 'Shorter, without a loop: `strings.Repeat("*", min(away, 20))`.',
    parking: '`min(price, 100)` stops the price in one word.',
    board: '`(row + col) % 2` changes with every step, right or down.',
  },
  tasks: {
    parking: {
      starter: prog`
package main

import "fmt"

func main() {
	var cars int
	fmt.Scan(&cars)

	fmt.Println(cars)
}
`,
    },
    board: {
      starter: prog`
package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)

	fmt.Println(n)
}
`,
    },
  },
  questions: {
    points: { code: 'age, points := {=age}, 0\nif age >= 12 {\n\tpoints += 1\n}\nif age < 12 || age > 60 {\n\tpoints += 10\n}\nif !(age < 18) {\n\tpoints += 100\n}\nfmt.Println(points)' },
    triangle: { code: 'count := 0\nfor r := 1; r <= {=n}; r++ {\n\tfor c := 1; c <= r; c++ {\n\t\tcount++\n\t}\n}\nfmt.Println(count)' },
    chain: { code: 'n := {=n}\nif n >= {=a} {\n\tfmt.Println("{=x}")\n} else if n >= {=b} {\n\tfmt.Println("{=y}")\n} else {\n\tfmt.Println("{=z}")\n}' },
    sum: { code: 'total := 0\nfor i := 1; i < {=n}; i++ {\n\ttotal += i\n}\nfmt.Println(total)', line: 2, fix: 'for i := 1; i <= {=n}; i++ {', why: 'With `<` the loop ends before {=n} is added. `<=` includes it.' },
    guard: { code: 'x := 0\nif x {=cmp} 0 {=op} 10/x > 2 {\n\tfmt.Println("yes")\n} else {\n\tfmt.Println("no")\n}', prints: ['no\n', 'yes\n'] },
    halves: { code: 'n, rounds := {=n}, 0\nfor n > 1 {\n\tn = n / 2\n\trounds++\n}\nfmt.Println(rounds, n)' },
    stairs: { code: 'for r := 1; r <= {=n}; r++ {\n\tfor c := 1; c <= {=n}; c++ {\n\t\tfmt.Print("*")\n\t}\n\tfmt.Println()\n}', line: 2, fix: '\tfor c := 1; c <= r; c++ {', why: 'Every row gets {=n} stars. The inner loop has to end at the number of the row.' },
    'two-ifs': { code: 'n := {=n}\nif n%3 == 0 {\n\tn = n + 1\n}\nif n%2 == 0 {\n\tn = n + 10\n}\nfmt.Println(n)' },
    largest: { code: 'temps := []int{{=a}, {=b}, {=c}}\nbest := 0\nfor _, t := range temps {\n\tif t > best {\n\t\tbest = t\n\t}\n}\nfmt.Println(best)', line: 2, fix: 'best := temps[0]', why: 'All of them are below 0, so nothing ever beats the 0. Start with the first number of the list.' },
    skip: { code: 'total := 0\nfor i := 1; i <= 10; i++ {\n\tif i%2 == 0 {\n\t\tcontinue\n\t}\n\tif i > {=m} {\n\t\tbreak\n\t}\n\ttotal += i\n}\nfmt.Println(total)' },
  },
}
export default pack
