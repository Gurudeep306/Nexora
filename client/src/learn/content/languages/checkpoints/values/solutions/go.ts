import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'

const read = prog`
package main

import (
	"bufio"
	"fmt"
	"os"
	"strings"
)

func main() {
	in := bufio.NewReader(os.Stdin)
	place, _ := in.ReadString('\n')
	place = strings.TrimSpace(place)
	var bill, people int
	fmt.Fscan(in, &bill, &people)

	fmt.Printf("%s: %d rupees for %d people\n", place, bill, people)
}
`
/** More lines at the end of `main`. */
const more = (code: string, lines: string) => code.replace(/}\n$/, () => lines + '}\n')
const share = more(read, String.raw`	fmt.Printf("Each: %d, left over: %d\n", bill/people, bill%people)
`)
const tip = more(swap(share, ['var bill, people int', 'var bill, people, percent int'], ['&bill, &people)', '&bill, &people, &percent)']), String.raw`
	tip := float64(bill*percent) / 100
	total := float64(bill) + tip
	fmt.Printf("With tip: %.2f\n", total)
`)
const tidy = more(tip, String.raw`	fmt.Printf("Tip %10.2f\n", tip)
	fmt.Printf("Each%10.2f\n", total/float64(people))
`)

const solutions: PackSolutions = {
  read,
  share,
  tip,
  tidy,
  notes: prog`
package main

import "fmt"

func main() {
	var amount int
	fmt.Scan(&amount)

	n500 := amount / 500
	amount %= 500
	n100 := amount / 100
	amount %= 100
	fmt.Println(n500, n100, amount/10, amount%10)
}
`,
  secret: prog`
package main

import "fmt"

func main() {
	var letter rune
	var k int
	fmt.Scanf("%c %d", &letter, &k)

	place := int(letter - 'A')
	place = (place + k) % 26
	fmt.Printf("%c\n", 'A'+place)
}
`,
}
export default solutions
