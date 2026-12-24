import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'go',
  tasks: {
    hills: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads road.
	road := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		road = append(road, x)
	}

	hills := 0
	// your code here
	fmt.Println(hills)
}
`,
      idiom: "`len(road)-1` is a plain `int`. For an empty list it is -1, and the loop doesn't start.",
    },
    'slot-in': {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads child and line.
	var child int
	fmt.Scan(&child)
	line := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		line = append(line, x)
	}

	// your code here
	for _, height := range line {
		fmt.Print(height, " ")
	}
	fmt.Println()
}
`,
      idiom: '`slices.Insert` hands back the longer list, so the result has to be stored: `line = slices.Insert(…)`.',
    },
    counter: {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads digits.
	digits := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		digits = append(digits, x)
	}

	// your code here
	for _, digit := range digits {
		fmt.Print(digit, " ")
	}
	fmt.Println()
}
`,
      idiom: '`slices.Insert(digits, 0, 1)`: into this list, at position 0, the number 1.',
    },
    'fair-cut': {
      starter: prog`
package main

import "fmt"

func main() {
	// This part reads pieces.
	pieces := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		pieces = append(pieces, x)
	}

	cut := 0 // your code here
	if cut > 0 {
		fmt.Println(cut)
	} else {
		fmt.Println("none")
	}
}
`,
      idiom: '`range` gives position and piece together, so nothing has to be looked up.',
    },
  },
}
export default pack
