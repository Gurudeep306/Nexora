import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  better: prog`
package main

import "fmt"

func main() {
	// This part reads n, the old marks and the new ones.
	var n int
	fmt.Scan(&n)
	old := make([]int, n)
	now := make([]int, n)
	for i := range old {
		fmt.Scan(&old[i])
	}
	for i := range now {
		fmt.Scan(&now[i])
	}

	count, gained := 0, 0
	for i, mark := range now {
		if mark > old[i] {
			count++
			gained += mark - old[i]
		}
	}
	fmt.Println(count, gained)
}
`,
  bicycle: prog`
package main

import "fmt"

func main() {
	// This part reads price and money, day by day.
	var price int
	fmt.Scan(&price)
	money := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		money = append(money, x)
	}

	saved, day := 0, 0
	for i, coins := range money {
		saved += coins
		if saved >= price {
			day = i + 1
			break
		}
	}
	if day > 0 {
		fmt.Println(day)
	} else {
		fmt.Println("not yet")
	}
}
`,
  'short-name': prog`
package main

import (
	"bufio"
	"fmt"
	"os"
	"strings"
)

func main() {
	// This part reads the line name.
	in := bufio.NewScanner(os.Stdin)
	in.Scan()
	name := in.Text()

	result := ""
	for _, word := range strings.Fields(name) {
		if word[0] >= 'A' && word[0] <= 'Z' {
			result += word[:1]
		}
	}
	fmt.Println(result)
}
`,
  'empty-shop': prog`
package main

import (
	"fmt"
	"slices"
)

type visit struct{ in, out int }

func main() {
	// This part reads the visits.
	var n int
	fmt.Scan(&n)
	visits := make([]visit, n)
	for i := range visits {
		fmt.Scan(&visits[i].in, &visits[i].out)
	}

	slices.SortFunc(visits, func(a, b visit) int { return a.in - b.in })
	empty := 0
	latest := visits[0].out
	for _, v := range visits {
		if v.in > latest {
			empty += v.in - latest
		}
		latest = max(latest, v.out)
	}
	fmt.Println(empty)
}
`,
}
export default solutions
