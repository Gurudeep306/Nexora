import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  century: prog`
package main

import "fmt"

func main() {
	var seconds int64 = 36500 * 24 * 60 * 60
	fmt.Println(seconds)
}
`,
  hours: prog`
package main

import "fmt"

func main() {
	minutes := 500
	fmt.Println(minutes / 60, minutes % 60)
}
`,
  average: prog`
package main

import "fmt"

func main() {
	a := 70.0
	b := 85.0
	c := 92.0
	fmt.Printf("%.1f\n", (a + b + c) / 3)
}
`,
  'two-orders': prog`
package main

import "fmt"

func main() {
	price := 40
	delivery := 25
	fmt.Println((price * 3 + delivery) * 2)
}
`,
  percent: prog`
package main

import "fmt"

func main() {
	right := 45
	total := 60
	fmt.Println(right * 100 / total)
}
`,
}
export default solutions
