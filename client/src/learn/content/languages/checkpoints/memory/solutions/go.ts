import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'

const MAIN = 'func main() {\n'
/** More lines at the end of `main`. */
const more = (code: string, lines: string) => code.replace(/}\n$/, () => lines + '}\n')
const load = prog`
package main

import "fmt"

type Parcel struct {
	name  string
	kilos int
}

func main() {
	var n int
	fmt.Scan(&n)
	parcels := make([]Parcel, n)
	total := 0
	for i := range parcels {
		fmt.Scan(&parcels[i].name, &parcels[i].kilos)
		total += parcels[i].kilos
	}

	fmt.Printf("Total: %d kg\n", total)
	fmt.Print("Parcels:")
	for _, p := range parcels {
		fmt.Print(" ", p.name)
	}
	fmt.Println()
}
`
const heaviest = more(
  swap(load, [MAIN, `func heaviest(parcels []Parcel) Parcel {
	best := parcels[0]
	for _, p := range parcels {
		if p.kilos > best.kilos {
			best = p
		}
	}
	return best
}

${MAIN}`]),
  String.raw`
	top := heaviest(parcels)
	fmt.Printf("Heaviest: %s, %d kg\n", top.name, top.kilos)
`,
)
const scans = more(
  swap(
    heaviest,
    ['type Parcel struct {\n	name  string\n	kilos int\n', `type Status int

const (
	Waiting Status = iota
	OnTheWay
	Delivered
)

type Parcel struct {
	name   string
	kilos  int
	status Status
`],
    [MAIN, `func scan(p *Parcel) {
	if p.status == Waiting {
		p.status = OnTheWay
	} else {
		p.status = Delivered
	}
}

func count(parcels []Parcel, status Status) int {
	found := 0
	for _, p := range parcels {
		if p.status == status {
			found++
		}
	}
	return found
}

${MAIN}`],
  ),
  String.raw`
	var number int
	for {
		if _, err := fmt.Scan(&number); err != nil {
			break
		}
		scan(&parcels[number-1])
	}
	waiting, onTheWay, delivered := count(parcels, Waiting), count(parcels, OnTheWay), count(parcels, Delivered)
	fmt.Printf("Waiting %d, on the way %d, delivered %d\n", waiting, onTheWay, delivered)
`,
)
const tomorrow = more(
  swap(scans, [MAIN, `func leftOver(parcels []Parcel) []Parcel {
	left := []Parcel{}
	for _, p := range parcels {
		if p.status != Delivered {
			p.status = Waiting
			left = append(left, p)
		}
	}
	return left
}

${MAIN}`]),
  String.raw`
	left := leftOver(parcels)
	fmt.Print("Tomorrow:")
	for _, p := range left {
		fmt.Print(" ", p.name)
	}
	fmt.Println()
	fmt.Printf("Waiting tomorrow %d, today %d\n", count(left, Waiting), count(parcels, Waiting))
`,
)

const solutions: PackSolutions = {
  load,
  heaviest,
  scans,
  tomorrow,
  rises: prog`
package main

import "fmt"

func show(numbers []int) {
	for i, x := range numbers {
		if i > 0 {
			fmt.Print(" ")
		}
		fmt.Print(x)
	}
	fmt.Println()
}

func main() {
	days := []int{}
	for {
		var day int
		if _, err := fmt.Scan(&day); err != nil {
			break
		}
		days = append(days, day)
	}

	changes := make([]int, len(days))
	for i := 1; i < len(days); i++ {
		changes[i] = days[i] - days[i-1]
	}
	show(days)
	show(changes)
}
`,
  credit: prog`
package main

import "fmt"

type Person struct {
	name string
	owes int
}

func find(people []Person, name string) int {
	for i, p := range people {
		if p.name == name {
			return i
		}
	}
	return -1
}

func main() {
	var n int
	fmt.Scan(&n)
	people := []Person{}
	for i := 0; i < n; i++ {
		var one Person
		fmt.Scan(&one.name, &one.owes)
		if at := find(people, one.name); at >= 0 {
			people[at].owes += one.owes
		} else {
			people = append(people, one)
		}
	}

	for _, p := range people {
		if p.owes != 0 {
			fmt.Println(p.name, p.owes)
		}
	}
}
`,
}
export default solutions
