import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'last-empty': prog`
package main

import "fmt"

func main() {
	// This part reads customers.
	customers := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		customers = append(customers, x)
	}

	hour := 0
	last := 0
	for _, count := range customers {
		hour++
		if count == 0 {
			last = hour
		}
	}
	fmt.Println(last)
}
`,
  cinema: prog`
package main

import "fmt"

var inside = 0

func enter() {
	inside++
}

func leave() {
	inside--
}

func main() {
	// This part reads moves.
	moves := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		moves = append(moves, x)
	}

	for _, move := range moves {
		if move == 1 {
			enter()
		} else {
			leave()
		}
	}
	fmt.Println(inside)
}
`,
  'best-week': prog`
package main

import "fmt"

func main() {
	// This part reads weeks and km.
	var weeks int
	fmt.Scan(&weeks)
	km := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		km = append(km, x)
	}

	best := 0
	most := -1
	for week := 0; week < weeks; week++ {
		sum := 0
		for day := 0; day < 4; day++ {
			sum += km[week*4+day]
		}
		if sum > most {
			most = sum
			best = week + 1
		}
	}
	fmt.Println(best, most)
}
`,
  bell: prog`
package main

import "fmt"

var last = -5

func ring(now int) bool {
	if now-last < 5 {
		return false
	}
	last = now
	return true
}

func main() {
	// This part reads presses.
	presses := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		presses = append(presses, x)
	}

	rings := 0
	for _, now := range presses {
		if ring(now) {
			rings++
		}
	}
	fmt.Println(rings)
}
`,
}
export default solutions
