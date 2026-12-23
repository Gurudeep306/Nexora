import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'go',
  starter: prog`
package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)

	for i := 0; i < n; i++ {
		var item string
		var pieces, price int
		fmt.Scan(&item, &pieces, &price)
		fmt.Println(item, pieces, price)
	}
}
`,
  idioms: {
    sum: 'Work out `money` once per sale. The next steps need it too.',
    biggest: 'Two values can change in one line: `best, bestItem = money, item`.',
    items: 'Go mixes up the order of a map on purpose, so keep the names in a slice too.',
    top: '`slices.SortStableFunc` leaves equal ones in their order.',
    seats: '`strings.Contains(row, strings.Repeat(".", k))` asks the whole question at once.',
    both: 'Go has no set. A `map[string]bool` does the same.',
  },
  tasks: {
    seats: { starter: prog`
package main

import "fmt"

func main() {
	var rows, k int
	fmt.Scan(&rows, &k)
	hall := make([]string, rows)
	for r := range hall {
		fmt.Scan(&hall[r])
	}

	fmt.Println(hall, k)
}
` },
    both: { starter: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
	"strings"
)

func main() {
	in := bufio.NewScanner(os.Stdin)
	in.Scan()
	first := strings.Fields(in.Text())
	in.Scan()
	second := strings.Fields(in.Text())

	fmt.Println(first, second)
}
` },
  },
  questions: {
    places: { code: 'xs := []int{{=a}, {=b}, {=c}, {=d}}\nxs[1] = xs[2]\nfmt.Println(xs[1] + xs[3])' },
    fields: { code: 'line := "{=s}"\npieces := strings.Split(line, ",")\nfmt.Println(len(pieces))' },
    all: { code: 'xs := []int{{=a}, {=b}, {=c}}\ntotal := 0\nfor i := 1; i < len(xs); i++ {\n\ttotal += xs[i]\n}\nfmt.Println(total)', line: 3, fix: 'for i := 0; i < len(xs); i++ {', why: 'The first number is at place 0. Starting at 1 leaves it out.' },
    column: { code: 'grid := [][]int{{1, 2, 3}, {4, 5, 6}}\ntotal := 0\nfor _, row := range grid {\n\ttotal += row[{=c}]\n}\nfmt.Println(total)' },
    letters: { code: "count := map[rune]int{}\nfor _, ch := range \"{=w}\" {\n\tcount[ch]++\n}\nfmt.Println(count['{=x}'], len(count))" },
    cheaper: { code: 'total := 0\nfor _, p := range []int{{=a}, {=b}, {=c}} {\n\tif p < 100 {\n\t\tcontinue\n\t}\n\ttotal += p - 10\n}\nfmt.Println(total)' },
    tea: { code: 'items := []string{"tea", "pen", "tea"}\npieces := []int{{=a}, {=b}, {=c}}\nsold := map[string]int{}\nfor i, item := range items {\n\tsold[item] = pieces[i]\n}\nfmt.Println(sold["tea"])', line: 5, fix: '\tsold[item] += pieces[i]', why: 'The second tea replaces the first one. The new pieces have to be added to the old.' },
    around: { code: 'word := "{=w}"\nout := ""\nfor _, ch := range word {\n\tout = string(ch) + out\n}\nfmt.Println(out)' },
    marks: { code: 'marks := []int{{=a}, {=b}, {=c}}\nslices.SortFunc(marks, func(a, b int) int { return a - b })\nfmt.Println(marks[0], marks[1], marks[2])', line: 2, fix: 'slices.SortFunc(marks, func(a, b int) int { return b - a })', why: '`a - b` puts the smaller one first. Turned around, the larger one comes first.' },
    different: { code: 'seen := map[int]bool{}\nfor _, x := range []int{{=a}, {=b}, {=c}, {=d}, {=e}} {\n\tseen[x] = true\n}\nfmt.Println(len(seen))' },
  },
}
export default pack
