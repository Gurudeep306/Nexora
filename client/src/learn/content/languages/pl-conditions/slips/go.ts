import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/** Conditions: the wrong programs each task has a reply for, in Go. Only the checker reads them. */
const slips: PackSlips = {
  pass: {
    edge: prog`
package main

import "fmt"

func main() {
	var marks int
	fmt.Scan(&marks)
	passed := marks > 40
	if passed {
		fmt.Println("yes")
	} else {
		fmt.Println("no")
	}
}
`,
    reversed: prog`
package main

import "fmt"

func main() {
	var marks int
	fmt.Scan(&marks)
	passed := marks < 40
	if passed {
		fmt.Println("yes")
	} else {
		fmt.Println("no")
	}
}
`,
  },
  digits: {
    ends: prog`
package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)
	two := n > 10 && n < 99
	if two {
		fmt.Println("yes")
	} else {
		fmt.Println("no")
	}
}
`,
    or: prog`
package main

import "fmt"

func main() {
	var n int
	fmt.Scan(&n)
	two := n >= 10 || n <= 99
	if two {
		fmt.Println("yes")
	} else {
		fmt.Println("no")
	}
}
`,
  },
  leap: {
    four: prog`
package main

import "fmt"

func main() {
	var year int
	fmt.Scan(&year)
	leap := year % 4 == 0
	if leap {
		fmt.Println("yes")
	} else {
		fmt.Println("no")
	}
}
`,
    century: prog`
package main

import "fmt"

func main() {
	var year int
	fmt.Scan(&year)
	leap := year % 4 == 0 && year % 100 != 0
	if leap {
		fmt.Println("yes")
	} else {
		fmt.Println("no")
	}
}
`,
  },
  average: {
    above: prog`
package main

import "fmt"

func main() {
	var total, count int
	fmt.Scan(&total, &count)
	good := count != 0 && total/count > 40
	if good {
		fmt.Println("yes")
	} else {
		fmt.Println("no")
	}
}
`,
    zero: prog`
package main

import "fmt"

func main() {
	var total, count int
	fmt.Scan(&total, &count)
	good := count == 0 || total/count >= 40
	if good {
		fmt.Println("yes")
	} else {
		fmt.Println("no")
	}
}
`,
    late: prog`
package main

import "fmt"

func main() {
	var total, count int
	fmt.Scan(&total, &count)
	good := total/count >= 40 && count != 0
	if good {
		fmt.Println("yes")
	} else {
		fmt.Println("no")
	}
}
`,
  },
  left: {
    none: prog`
package main

import "fmt"

func main() {
	var left int
	fmt.Scan(&left)
	some := left >= 0
	if some {
		fmt.Println("yes")
	} else {
		fmt.Println("no")
	}
}
`,
    two: prog`
package main

import "fmt"

func main() {
	var left int
	fmt.Scan(&left)
	some := left > 1
	if some {
		fmt.Println("yes")
	} else {
		fmt.Println("no")
	}
}
`,
    minus: prog`
package main

import "fmt"

func main() {
	var left int
	fmt.Scan(&left)
	some := left != 0
	if some {
		fmt.Println("yes")
	} else {
		fmt.Println("no")
	}
}
`,
  },
}
export default slips
