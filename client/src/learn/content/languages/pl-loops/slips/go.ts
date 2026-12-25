import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/* The known mistakes of each make, one program each. Only the checker reads this file. */
const slips: PackSlips = {
  doubling: {
    'one-more': prog`
package main

import "fmt"

func main() {
	var goal int
	fmt.Scan(&goal)

	money := 1
	days := 0
	for money <= goal {
		money *= 2
		days++
	}
	fmt.Println(days)
}
`,
    'prints-money': prog`
package main

import "fmt"

func main() {
	var goal int
	fmt.Scan(&goal)

	money := 1
	days := 0
	for money < goal {
		money *= 2
		days++
	}
	fmt.Println(money)
}
`,
    'no-update': prog`
package main

import "fmt"

func main() {
	var goal int
	fmt.Scan(&goal)

	money := 1
	days := 0
	for money < goal {
		days++
	}
	fmt.Println(days)
}
`,
  },
  table: {
    'stops-early': prog`
package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)

	for i := 1; i <= 4; i++ {
		fmt.Println(n * i)
	}
}
`,
    'from-zero': prog`
package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)

	for i := 0; i <= 4; i++ {
		fmt.Println(n * i)
	}
}
`,
    'six-lines': prog`
package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)

	for i := 0; i <= 5; i++ {
		fmt.Println(n * i)
	}
}
`,
  },
  above: {
    'with-30': prog`
package main

import "fmt"

func main() {
	temps := []int{}
	for t := 0; ; {
		if _, err := fmt.Scan(&t); err != nil {
			break
		}
		temps = append(temps, t)
	}

	for _, t := range temps {
		if t >= 30 {
			fmt.Println(t)
		}
	}
}
`,
    'first-only': prog`
package main

import "fmt"

func main() {
	temps := []int{}
	for t := 0; ; {
		if _, err := fmt.Scan(&t); err != nil {
			break
		}
		temps = append(temps, t)
	}

	for _, t := range temps {
		if t > 30 {
			fmt.Println(t)
			break
		}
	}
}
`,
    positions: prog`
package main

import "fmt"

func main() {
	temps := []int{}
	for t := 0; ; {
		if _, err := fmt.Scan(&t); err != nil {
			break
		}
		temps = append(temps, t)
	}

	for i, t := range temps {
		if t > 30 {
			fmt.Println(i)
		}
	}
}
`,
  },
  'first-negative': {
    value: prog`
package main

import "fmt"

func main() {
	xs := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		xs = append(xs, x)
	}

	at := 0
	for _, x := range xs {
		if x < 0 {
			at = x
			break
		}
	}
	if at != 0 {
		fmt.Println(at)
	} else {
		fmt.Println("none")
	}
}
`,
    last: prog`
package main

import "fmt"

func main() {
	xs := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		xs = append(xs, x)
	}

	at := -1
	for i, x := range xs {
		if x < 0 {
			at = i
		}
	}
	if at >= 0 {
		fmt.Println(at)
	} else {
		fmt.Println("none")
	}
}
`,
    'from-one': prog`
package main

import "fmt"

func main() {
	xs := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		xs = append(xs, x)
	}

	at := -1
	for i, x := range xs {
		if x < 0 {
			at = i + 1
			break
		}
	}
	if at >= 0 {
		fmt.Println(at)
	} else {
		fmt.Println("none")
	}
}
`,
    'none-each': prog`
package main

import "fmt"

func main() {
	xs := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		xs = append(xs, x)
	}

	for i, x := range xs {
		if x < 0 {
			fmt.Println(i)
			break
		} else {
			fmt.Println("none")
		}
	}
}
`,
    'none-after': prog`
package main

import "fmt"

func main() {
	xs := []int{}
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		xs = append(xs, x)
	}

	for i, x := range xs {
		if x < 0 {
			fmt.Println(i)
			break
		}
	}
	fmt.Println("none")
}
`,
  },
  streak: {
    'all-days': prog`
package main

import "fmt"

func main() {
	days := []int{}
	for d := 0; ; {
		if _, err := fmt.Scan(&d); err != nil {
			break
		}
		days = append(days, d)
	}

	now := 0
	for _, d := range days {
		if d == 1 {
			now++
		}
	}
	fmt.Println(now)
}
`,
    'last-one': prog`
package main

import "fmt"

func main() {
	days := []int{}
	for d := 0; ; {
		if _, err := fmt.Scan(&d); err != nil {
			break
		}
		days = append(days, d)
	}

	now := 0
	for _, d := range days {
		if d == 1 {
			now++
		} else {
			now = 0
		}
	}
	fmt.Println(now)
}
`,
  },
}
export default slips
