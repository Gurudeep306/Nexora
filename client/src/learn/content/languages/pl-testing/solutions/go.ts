import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  changed: prog`
package main

import "fmt"

func main() {
	changed := 0
	var was, now int
	for {
		if _, err := fmt.Scan(&was, &now); err != nil {
			break
		}
		if was != now {
			changed++
		}
	}
	if changed == 0 {
		fmt.Println("safe")
	} else {
		fmt.Println(changed, "changed")
	}
}
`,
  differ: prog`
package main

import "fmt"

func slow(n int) int {
	digits := 1
	for n >= 10 {
		n /= 10
		digits++
	}
	return digits
}

func quick(n int) int {
	switch {
	case n < 10:
		return 1
	case n < 100:
		return 2
	case n <= 1000:
		return 3
	}
	return 4
}

func main() {
	var top int
	fmt.Scan(&top)
	for n := 0; n <= top; n++ {
		if slow(n) != quick(n) {
			fmt.Println(n)
			return
		}
	}
	fmt.Println("same")
}
`,
  ago: prog`
package main

import "fmt"

func ago(minutes int) string {
	if minutes == 0 {
		return "just now"
	}
	number, unit := minutes, "minute"
	if minutes >= 60 {
		number, unit = minutes/60, "hour"
	}
	if number != 1 {
		unit += "s"
	}
	return fmt.Sprintf("%d %s ago", number, unit)
}

func main() {
	var minutes int
	for {
		if _, err := fmt.Scan(&minutes); err != nil {
			break
		}
		fmt.Println(ago(minutes))
	}
}
`,
  carts: prog`
package main

import (
	"fmt"
	"strconv"
)

func main() {
	total := 0
	var word string
	for {
		if _, err := fmt.Scan(&word); err != nil {
			break
		}
		switch word {
		case "new":
			total = 0
		case "end":
			fmt.Println(total)
		default:
			price, _ := strconv.Atoi(word)
			total += price
		}
	}
}
`,
  report: prog`
package main

import "fmt"

func main() {
	passed, tests := 0, 0
	var name string
	var got, want int
	for {
		if _, err := fmt.Scan(&name, &got, &want); err != nil {
			break
		}
		tests++
		if got == want {
			passed++
			fmt.Println("ok", name)
		} else {
			fmt.Printf("FAIL %s: %d, not %d\n", name, got, want)
		}
	}
	fmt.Println(passed, "of", tests, "passed")
}
`,
}
export default solutions
