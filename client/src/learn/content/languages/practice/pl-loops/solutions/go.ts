import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'digits-back': prog`
package main

import "fmt"

func main() {
	// This part reads n.
	var n int
	fmt.Scan(&n)

	fmt.Println(n % 10)
	n = n / 10
	for n > 0 {
		fmt.Println(n % 10)
		n = n / 10
	}
}
`,
  rain: prog`
package main

import "fmt"

func main() {
	// This part reads rain.
	rain := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		rain = append(rain, x)
	}

	total := 0
	wet := 0
	for _, mm := range rain {
		total += mm
		if mm > 0 {
			wet++
		}
	}
	fmt.Println(total, wet)
}
`,
  over: prog`
package main

import "fmt"

func main() {
	// This part reads balls.
	balls := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		balls = append(balls, x)
	}

	runs := 0
	wickets := 0
	for _, ball := range balls {
		if ball == -1 {
			wickets++
		} else {
			runs += ball
		}
	}
	fmt.Printf("%d/%d\n", runs, wickets)
}
`,
  'runner-up': prog`
package main

import "fmt"

func main() {
	// This part reads scores.
	scores := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		scores = append(scores, x)
	}

	highest := scores[0]
	for _, score := range scores {
		if score > highest {
			highest = score
		}
	}
	second := 0
	found := false
	for _, score := range scores {
		if score < highest && (!found || score > second) {
			second = score
			found = true
		}
	}
	if found {
		fmt.Println(second)
	} else {
		fmt.Println("none")
	}
}
`,
}
export default solutions
