import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/** if, else and switch: the wrong programs each task has a reply for, in Go. Only the checker reads them. */
const slips: PackSlips = {
  result: {
    edge: prog`
package main

import "fmt"

func main() {
	var marks int
	fmt.Scan(&marks)
	if marks > 40 {
		fmt.Println("pass")
	} else {
		fmt.Printf("needs %d more\n", 40-marks)
	}
}
`,
    minus: prog`
package main

import "fmt"

func main() {
	var marks int
	fmt.Scan(&marks)
	if marks >= 40 {
		fmt.Println("pass")
	} else {
		fmt.Printf("needs %d more\n", marks-40)
	}
}
`,
    both: prog`
package main

import "fmt"

func main() {
	var marks int
	fmt.Scan(&marks)
	if marks >= 40 {
		fmt.Println("pass")
	}
	fmt.Printf("needs %d more\n", 40-marks)
}
`,
  },
  fare: {
    order: prog`
package main

import "fmt"

func main() {
	var age int
	fmt.Scan(&age)
	if age < 60 {
		fmt.Println("20")
	} else if age < 18 {
		fmt.Println("10")
	} else if age < 5 {
		fmt.Println("0")
	} else {
		fmt.Println("10")
	}
}
`,
    apart: prog`
package main

import "fmt"

func main() {
	var age int
	fmt.Scan(&age)
	if age < 5 {
		fmt.Println("0")
	}
	if age < 18 {
		fmt.Println("10")
	}
	if age < 60 {
		fmt.Println("20")
	} else {
		fmt.Println("10")
	}
}
`,
  },
  days: {
    six: prog`
package main

import "fmt"

func main() {
	var day int
	fmt.Scan(&day)
	switch day {
	case 1, 2, 3, 4, 5, 6:
		fmt.Println("weekday")
	case 7:
		fmt.Println("weekend")
	default:
		fmt.Println("no such day")
	}
}
`,
    below: prog`
package main

import "fmt"

func main() {
	var day int
	fmt.Scan(&day)
	if day < 6 {
		fmt.Println("weekday")
	} else if day < 8 {
		fmt.Println("weekend")
	} else {
		fmt.Println("no such day")
	}
}
`,
  },
  bigger: {
    smaller: prog`
package main

import "fmt"

func main() {
	var a, b int
	fmt.Scan(&a, &b)
	bigger := b
	if a < b {
		bigger = a
	}
	fmt.Println(bigger)
}
`,
    zero: prog`
package main

import "fmt"

func main() {
	var a, b int
	fmt.Scan(&a, &b)
	bigger := b
	if a > 0 {
		bigger = a
	}
	fmt.Println(bigger)
}
`,
    tie: prog`
package main

import "fmt"

func main() {
	var a, b int
	fmt.Scan(&a, &b)
	if a > b {
		fmt.Println(a)
	}
	if b > a {
		fmt.Println(b)
	}
}
`,
  },
  door: {
    age: prog`
package main

import "fmt"

func main() {
	var ticket, age int
	fmt.Scan(&ticket, &age)
	if age < 18 {
		fmt.Println("too young")
	} else if ticket == 1 {
		fmt.Println("come in")
	} else {
		fmt.Println("buy a ticket")
	}
}
`,
    edge: prog`
package main

import "fmt"

func main() {
	var ticket, age int
	fmt.Scan(&ticket, &age)
	if ticket == 1 {
		if age > 18 {
			fmt.Println("come in")
		} else {
			fmt.Println("too young")
		}
	} else {
		fmt.Println("buy a ticket")
	}
}
`,
  },
}
export default slips
