import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  fits: prog`
package main

import "fmt"

type Rect struct {
	width, height int
}

func fits(parcel, box Rect) bool {
	straight := parcel.width <= box.width && parcel.height <= box.height
	turned := parcel.height <= box.width && parcel.width <= box.height
	return straight || turned
}

func main() {
	// This part reads the parcel and the box.
	var parcel, box Rect
	fmt.Scan(&parcel.width, &parcel.height, &box.width, &box.height)

	if fits(parcel, box) {
		fmt.Println("yes")
	} else {
		fmt.Println("no")
	}
}
`,
  compass: prog`
package main

import "fmt"

type Direction int

const (
	North Direction = iota
	East
	South
	West
)

func turned(d Direction, step rune) Direction {
	if step == 'R' {
		return (d + 1) % 4
	}
	return (d + 3) % 4
}

func main() {
	// This part reads the steps, one letter after the other.
	var steps string
	fmt.Scan(&steps)

	names := []string{"north", "east", "south", "west"}
	d := North
	for _, step := range steps {
		d = turned(d, step)
	}
	fmt.Println(names[d])
}
`,
  points: prog`
package main

import (
	"fmt"
	"slices"
)

type Team struct {
	name         string
	points, runs int
}

func main() {
	// This part reads the teams.
	var n int
	fmt.Scan(&n)
	teams := make([]Team, n)
	for i := range teams {
		fmt.Scan(&teams[i].name, &teams[i].points, &teams[i].runs)
	}

	slices.SortStableFunc(teams, func(a, b Team) int {
		if a.points != b.points {
			return b.points - a.points
		}
		return b.runs - a.runs
	})
	for _, t := range teams {
		fmt.Println(t.name)
	}
}
`,
  rooms: prog`
package main

import "fmt"

type Room struct {
	number, beds int
	taken        bool
}

func main() {
	// This part reads the rooms.
	var n int
	fmt.Scan(&n)
	rooms := make([]Room, n)
	for i := range rooms {
		fmt.Scan(&rooms[i].number, &rooms[i].beds)
	}

	// This part reads one group after the other.
	for group := 0; ; {
		if _, err := fmt.Scan(&group); err != nil {
			break
		}
		best := -1 // the place of the best room so far
		for i, room := range rooms {
			if !room.taken && room.beds >= group {
				if best == -1 || room.beds < rooms[best].beds {
					best = i
				}
			}
		}
		if best == -1 {
			fmt.Println("none")
		} else {
			fmt.Println(rooms[best].number)
			rooms[best].taken = true
		}
	}
}
`,
}
export default solutions
