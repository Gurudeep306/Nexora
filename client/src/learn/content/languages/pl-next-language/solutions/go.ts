import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  share: prog`
package main

import "fmt"

func main() {
	var a, b, hour, shift int
	fmt.Scan(&a, &b, &hour, &shift)
	fmt.Println("each", a/b)
	fmt.Printf("exact %.1f\n", float64(a)/float64(b))
	fmt.Println("clock", ((hour+shift)%24+24)%24)
}
`,
  marks: prog`
package main

import (
	"fmt"
	"slices"
)

func main() {
	marks := make([]int, 4)
	for i := range marks {
		fmt.Scan(&marks[i])
	}
	ranked := slices.Clone(marks)
	slices.Sort(ranked)
	fmt.Println("first", marks[0])
	fmt.Printf("middle %.1f\n", float64(ranked[1]+ranked[2])/2)
	fmt.Println("highest", ranked[3])
}
`,
  words: prog`
package main

import (
	"fmt"
	"unicode/utf8"
)

func main() {
	var a, b string
	fmt.Scan(&a, &b)
	if a == b {
		fmt.Println("same yes")
	} else {
		fmt.Println("same no")
	}
	fmt.Println("letters", utf8.RuneCountInString(a))
}
`,
  stock: prog`
package main

import "fmt"

func main() {
	stock := map[string]int{}
	for {
		var command, name string
		if _, err := fmt.Scan(&command, &name); err != nil {
			break
		}
		if command == "put" {
			var count int
			fmt.Scan(&count)
			stock[name] = count
		} else if count, found := stock[name]; found {
			fmt.Println(count)
		} else {
			fmt.Println("none")
		}
	}
}
`,
}
export default solutions
