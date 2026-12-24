import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  clock: prog`
package main

import "fmt"

func main() {
	// This part reads hour and passed.
	var hour, passed int
	fmt.Scan(&hour, &passed)

	fmt.Println((hour + passed) % 24)
}
`,
  sale: prog`
package main

import "fmt"

func main() {
	// This part reads price and percent.
	var price, percent float64
	fmt.Scan(&price, &percent)

	fmt.Printf("%.2f\n", price*(100-percent)/100)
}
`,
  speed: prog`
package main

import "fmt"

func main() {
	// This part reads km, hours and minutes.
	var km, hours, minutes int
	fmt.Scan(&km, &hours, &minutes)

	time := float64(hours) + float64(minutes)/60
	fmt.Printf("%.1f\n", float64(km)/time)
}
`,
  'night-train': prog`
package main

import "fmt"

func main() {
	// This part reads h1, m1, h2 and m2.
	var h1, m1, h2, m2 int
	fmt.Scan(&h1, &m1, &h2, &m2)

	start := h1*60 + m1
	end := h2*60 + m2
	minutes := (end - start + 1440) % 1440
	fmt.Println(minutes/60, minutes%60)
}
`,
}
export default solutions
