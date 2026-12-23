import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  bigger: prog`
package main

import "fmt"

type Rect struct {
	width, height int
}

func bigger(a, b Rect) Rect {
	if b.width*b.height > a.width*a.height {
		return b
	}
	return a
}

func main() {
	var a, b Rect
	fmt.Scan(&a.width, &a.height, &b.width, &b.height)
	r := bigger(a, b)
	fmt.Println(r.width, r.height)
}
`,
  raised: prog`
package main

import "fmt"

type Student struct {
	name string
	mark int
}

func raised(s *Student) Student {
	return Student{s.name, min(s.mark+5, 100)}
}

func main() {
	var s Student
	fmt.Scan(&s.name, &s.mark)
	t := raised(&s)
	fmt.Println(s.name, s.mark)
	fmt.Println(t.name, t.mark)
}
`,
  top: prog`
package main

import "fmt"

type Student struct {
	name string
	mark int
}

func top(students []Student) Student {
	best := students[0]
	for _, s := range students {
		if s.mark > best.mark {
			best = s
		}
	}
	return best
}

func main() {
	var n int
	fmt.Scan(&n)
	students := make([]Student, n)
	for i := range students {
		fmt.Scan(&students[i].name, &students[i].mark)
	}
	best := top(students)
	fmt.Println(best.name, best.mark)
}
`,
  seconds: prog`
package main

import "fmt"

type Light int

const (
	Red Light = iota
	Green
	Yellow
)

func seconds(light Light) int {
	switch light {
	case Red:
		return 30
	case Green:
		return 25
	default:
		return 5
	}
}

func main() {
	var n int
	fmt.Scan(&n)
	lights := []Light{Red, Green, Yellow}
	total := 0
	for i := 0; i < n; i++ {
		total += seconds(lights[i%3])
	}
	fmt.Println(total)
}
`,
}
export default solutions
