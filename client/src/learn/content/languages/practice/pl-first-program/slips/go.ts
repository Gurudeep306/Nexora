import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/go'

const slips: PackSlips = {
  rangoli: {
    flat: prog`
package main

import "fmt"

func main() {
	fmt.Println("*")
	fmt.Println("***")
	fmt.Println("*****")
	fmt.Println("***")
	fmt.Println("*")
}
`,
    half: prog`
package main

import "fmt"

func main() {
	fmt.Println("  *")
	fmt.Println(" ***")
	fmt.Println("*****")
}
`,
  },
  'one-line': {
    one: swap(s['one-line'], ['Print(" -> Mumbai")', 'Println(" -> Mumbai")']),
    glued: swap(s['one-line'], ['" -> Mumbai"', '"->Mumbai"'], ['" -> Goa"', '"->Goa"']),
  },
  'clean-up': {
    test: swap(s['clean-up'], ['// fmt', 'fmt']),
    order: prog`
package main

import "fmt"

func main() {
	fmt.Println("3. Nagpur")
	// fmt.Println("test 123")
	fmt.Println("1. Mumbai")
	fmt.Println("2. Nashik")
}
`,
  },
  program: {
    bare: swap(s.program, ['\\"Take an umbrella\\"', 'Take an umbrella'], ['\\"Go\\"', 'Go']),
    spaces: swap(s.program, ['"\\tprint', '"    print']),
  },
}
export default slips
