import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'go',
  tasks: {
    'catch-them': {
      starter: prog`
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
		// your tests here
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
      idiom: 'This is how most Go tests look: a table of cases, and one loop over them.',
    },
    close: {
      starter: prog`
package main

import "fmt"

func main() {
	for {
		var want, got float64
		if _, err := fmt.Scan(&want, &got); err != nil {
			break
		}
		fmt.Println(want, got) // your code here
	}
}
`,
      idiom: '`math.Abs(want - got)` gives the distance.',
    },
    'should-fail': {
      starter: prog`
package main

import (
	"errors"
	"fmt"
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
		// your code here
		each, err := share(sweets, children)
		fmt.Println(each, err, "wanted", want)
	}
}
`,
      idiom: 'When `share` fails, `each` is 0. A test that only looks at `each` would take that for an answer.',
    },
    culprit: {
      starter: prog`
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

	culprit := n // your code here
	if !works(1) {
		culprit = 1
	}

	if asked > 10 {
		fmt.Println("too many tests")
	} else {
		fmt.Println(culprit)
	}
}
`,
      idiom: 'Git does this for you: `git bisect` takes you to the middle again and again, until one change is left.',
    },
  },
}
export default pack
