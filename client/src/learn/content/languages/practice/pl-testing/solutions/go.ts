import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'catch-them': prog`
package main

import "fmt"

func price(version, age int) int {
	low := age < 12 || age >= 60
	switch version {
	case 2:
		low = age <= 12 || age >= 60
	case 3:
		low = age < 12 || age > 60
	case 4:
		low = age < 11 || age >= 60
	case 5:
		low = age < 12 || age >= 59
	}
	if low {
		return 10
	}
	return 20
}

func main() {
	var version int
	fmt.Scan(&version)

	tests := []struct{ age, want int }{
		{5, 10}, {30, 20}, {75, 10},
		{11, 10}, {12, 20}, {59, 20}, {60, 10},
	}

	caught := false
	for _, test := range tests {
		if price(version, test.age) != test.want {
			caught = true
		}
	}
	if caught {
		fmt.Println("caught")
	} else {
		fmt.Println("all tests pass")
	}
}
`,
  close: prog`
package main

import "fmt"

func main() {
	for {
		var want, got float64
		if _, err := fmt.Scan(&want, &got); err != nil {
			break
		}
		apart := want - got
		if apart < 0 {
			apart = -apart
		}
		if apart < 0.01 {
			fmt.Println("ok")
		} else {
			fmt.Println("FAIL")
		}
	}
}
`,
  'should-fail': prog`
package main

import (
	"errors"
	"fmt"
	"strconv"
)

func share(sweets, children int) (int, error) {
	if children == 0 {
		return 0, errors.New("no children")
	}
	return sweets / children, nil
}

func main() {
	var sweets, children int
	var want string
	for {
		if _, err := fmt.Scan(&sweets, &children, &want); err != nil {
			break
		}
		each, err := share(sweets, children)
		passed := false
		if err != nil {
			passed = want == "error"
		} else {
			passed = want == strconv.Itoa(each)
		}
		if passed {
			fmt.Println("ok")
		} else {
			fmt.Println("FAIL")
		}
	}
}
`,
  culprit: prog`
package main

import "fmt"

var secret, asked int

// works plays the test. The culprit is secret: use only works.
func works(i int) bool {
	asked++
	return i < secret
}

func main() {
	var n int
	fmt.Scan(&n, &secret)

	from, to := 1, n
	for from < to {
		middle := (from + to) / 2
		if works(middle) {
			from = middle + 1
		} else {
			to = middle
		}
	}
	culprit := from

	if asked > 10 {
		fmt.Println("too many tests")
	} else {
		fmt.Println(culprit)
	}
}
`,
}
export default solutions
