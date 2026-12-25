import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'go',
  tasks: {
    fits: {
      starter: prog`
package main

import "fmt"

type Rect struct {
	width, height int
}

func fits(parcel, box Rect) bool {
	return parcel == box // your code here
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
      idiom: '`Rect{parcel.height, parcel.width}` is the turned parcel: the same question twice, with another record.',
    },
    compass: {
      starter: prog`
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
	return (d + 2) % 4 // your code here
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
      idiom: 'In Go `-1 % 4` is -1, not 3. So go 3 steps on instead of 1 back.',
    },
    points: {
      starter: prog`
package main

import "fmt"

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

	// your code here
	for _, t := range teams {
		fmt.Println(t.name)
	}
}
`,
      idiom: '`cmp.Or(b.points-a.points, b.runs-a.runs)` takes the first one that is not 0.',
    },
    rooms: {
      starter: prog`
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
		// your code here
		if best == -1 {
			fmt.Println("none")
		} else {
			fmt.Println(rooms[best].number)
			// and here
		}
	}
}
`,
      idiom: 'The `room` of a `range` loop is a copy. To change the list, write to `rooms[best]`.',
    },
  },
}
export default pack
