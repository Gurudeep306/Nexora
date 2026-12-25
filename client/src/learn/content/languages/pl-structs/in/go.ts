import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-rec-snap': prog`
name := "Asha"                   // @loose

type Student struct {
	name string
	mark int
}
s := Student{name, mark}   // @make
s.mark += 5                      // @change
fmt.Println(s.name, s.mark)      // @done`,
    'pl-rec-copy': prog`
s := Student{"Asha", 82}         // @start
t := s                           // @copy
t.mark = mark                    // @change
fmt.Println(s.mark, t.mark)      // @read`,
    'pl-rec-scan': prog`
best := students[0]              // @start
for _, s := range students[1:] {
	if s.mark > best.mark {      // @look
		best = s                 // @better
	}
}
fmt.Println(best.name)           // @done`,
    'pl-enum-light': prog`
light := Red                     // @start
for range n {
	switch light {
	case Red:
		light = Green            // @green
	case Green:
		light = Yellow           // @yellow
	case Yellow:
		light = Red              // @red
	}
}
fmt.Println(names[light])        // @done`,
  },
  syntax: {
    record: [
      'type ',
      ['Student', 'the name of the new type'],
      ' ',
      ['struct', 'a group of fields'],
      ' {\n\tname string\n\t',
      ['mark int', 'a field, then its type'],
      '\n}\n\ns := ',
      ['Student{"Asha", 82}', 'makes one, fields in this order'],
      '\n',
      ['s.mark', 'the mark inside s'],
      ' += 5',
    ],
    copies: [
      ['t := s', 'copies every field into t'],
      '\nt.mark = 95\np := ',
      ['&s', 'an arrow to s: nothing is copied'],
      '\n',
      ['p.mark', 'the dot follows the arrow by itself'],
      ' = 60',
    ],
    lists: [
      'students := ',
      ['[]Student', 'a slice that holds the records themselves'],
      '{\n\t',
      ['{"Asha", 82}', 'one record, number 0'],
      ',\n\t{"Ravi", 74},\n}\nfor _, ',
      ['s', 'a copy of one record each time round'],
      ' := range students {\n\tfmt.Println(',
      ['s.name', 'a field of that record'],
      ')\n}',
    ],
    enums: [
      ['type Light int', 'a number type of its own'],
      '\n\nconst (\n\t',
      ['Red', 'the first choice'],
      ' Light = ',
      ['iota', 'counts the lines: 0, 1, 2'],
      '\n\t',
      ['Green', 'the same again, one higher'],
      '\n\tYellow\n)\n\nlight := Red',
    ],
  },
  bridge: {
    record: {
      code: prog`
type Student struct {
	name string
	mark int
}

s := Student{"Asha", 82}
s.mark = 87`,
      rows: {
        define: { code: 'type Student struct { … }', look: 'struct' },
        make: { code: 'Student{"Asha", 82}', look: 'Type{ values }', note: 'Or by name: `Student{name: "Asha", mark: 82}`.' },
        read: { code: 's.mark', look: 'dot' },
        change: { code: 's.mark = 87', look: 'dot =' },
      },
    },
    copies: {
      code: prog`
t := s
p := &s
fmt.Println(t == s)`,
      rows: {
        assign: { code: 't := s', look: 't = s', means: 'copies' },
        copy: { code: 't := s', look: 'plain =' },
        equal: { code: 't == s', look: '==', note: 'Refused if a field is a slice or a map.' },
      },
    },
    lists: {
      code: prog`
students := []Student{{"Asha", 82}}
students = append(students, Student{"Ravi", 74})
for _, s := range students {
	fmt.Println(s.name)
}`,
      rows: {
        type: { code: '[]Student', look: 'slice' },
        add: { code: 'students = append(…)', look: 'append =' },
        each: { code: 'for _, s := range students', look: 'for range', means: 'copies each', note: 'To change one, write `students[i].mark`.' },
      },
    },
    enums: {
      code: prog`
type Light int

const (
	Red Light = iota
	Green
	Yellow
)

light := Red`,
      rows: {
        define: { code: 'const ( … = iota )', look: 'iota', note: 'Go has no enum of its own.' },
        use: { code: 'Red', look: 'Red' },
        under: { code: 'a whole number: 0, 1, 2', look: 'number' },
      },
    },
  },
  labs: {
    record: {
      code: prog`
package main

import "fmt"

type Student struct {
	name string
	mark int
}

func main() {
	asha := Student{"Asha", 82}
	ravi := Student{"Ravi", 74}
	asha.mark += 5
	fmt.Println(asha.name, asha.mark)
	fmt.Println(ravi.name, ravi.mark)
}
`,
      out: 'Asha 87\nRavi 74\n',
    },
    copies: {
      code: prog`
package main

import "fmt"

type Student struct {
	name string
	mark int
}

func main() {
	s := Student{"Asha", 82}
	t := s
	t.mark = 95
	p := &t // an arrow to t
	p.mark += 1
	fmt.Println(s.mark)
	fmt.Println(t.mark)
}
`,
      out: '82\n96\n',
      ask: { miss: ['', 'That is written into t, a student of its own.', 'Nobody wrote a 0.', 'Nothing is added to s.'], answer: 0, why: 't := s copied every field, so s keeps 82. The arrow p leads to t, which ends at 96.' },
    },
    lists: {
      code: prog`
package main

import "fmt"

type Student struct {
	name string
	mark int
}

func main() {
	students := []Student{
		{"Asha", 82},
		{"Ravi", 74},
		{"Meena", 91},
	}
	for _, s := range students {
		if s.mark >= 80 {
			fmt.Println(s.name)
		}
	}
}
`,
      out: 'Asha\nMeena\n',
    },
    enums: {
      code: prog`
package main

import "fmt"

type Light int

const (
	Red Light = iota
	Green
	Yellow
)

var names = []string{"red", "green", "yellow"}

func after(light Light) Light {
	switch light {
	case Red:
		return Green
	case Green:
		return Yellow
	default:
		return Red
	}
}

func main() {
	light := Red
	for i := 0; i < 4; i++ {
		light = after(light)
	}
	fmt.Println(names[light])
}
`,
      out: 'green\n',
    },
  },
  breaks: {
    record: {
      code: prog`
package main

import "fmt"

type Student struct {
	name string
	mark int
}

func main() {
	s := Student{"Asha", 82}
	fmt.Println(s.marks)
}
`,
      kind: 'compile',
      line: 12,
      shows: 's.marks undefined (type Student has no field or method marks)',
      match: 's.marks undefined',
      why: 'The field is called mark. The message names the type and the word it could not find.',
      fix: prog`
package main

import "fmt"

type Student struct {
	name string
	mark int
}

func main() {
	s := Student{"Asha", 82}
	fmt.Println(s.mark)
}
`,
      out: '82\n',
    },
    copies: {
      code: prog`
package main

import "fmt"

type Student struct {
	name string
	mark int
}

func raise(s Student) {
	s.mark += 5
}

func main() {
	asha := Student{"Asha", 82}
	raise(asha)
	fmt.Println(asha.mark)
}
`,
      kind: 'wrong',
      line: [10, 11],
      shows: '82\n',
      why: 'The function got a copy and raised that. Pass the address, and it reaches the real one.',
      fix: prog`
package main

import "fmt"

type Student struct {
	name string
	mark int
}

func raise(s *Student) {
	s.mark += 5
}

func main() {
	asha := Student{"Asha", 82}
	raise(&asha)
	fmt.Println(asha.mark)
}
`,
      out: '87\n',
    },
    lists: {
      code: prog`
package main

import "fmt"

type Student struct {
	name string
	mark int
}

func main() {
	students := []Student{{"Asha", 82}, {"Ravi", 74}}
	for _, s := range students {
		s.mark += 5
	}
	for _, s := range students {
		fmt.Println(s.name, s.mark)
	}
}
`,
      kind: 'wrong',
      line: [13, 12],
      shows: 'Asha 82\nRavi 74\n',
      why: 'range hands you a copy of each record. The copies grow and are thrown away.',
      fix: prog`
package main

import "fmt"

type Student struct {
	name string
	mark int
}

func main() {
	students := []Student{{"Asha", 82}, {"Ravi", 74}}
	for i := range students {
		students[i].mark += 5
	}
	for _, s := range students {
		fmt.Println(s.name, s.mark)
	}
}
`,
      out: 'Asha 87\nRavi 79\n',
    },
    enums: {
      code: prog`
package main

import "fmt"

type Light int

const (
	Red Light = iota
	Green
	Yellow
)

func main() {
	light := Yellow
	light = light + 1
	switch light {
	case Red:
		fmt.Println("stop")
	case Green:
		fmt.Println("go")
	default:
		fmt.Println("slow down")
	}
}
`,
      kind: 'wrong',
      line: 15,
      shows: 'slow down\n',
      why: 'Yellow is 2, so light became 3: no colour at all. Go stores it without a word.',
      fix: prog`
package main

import "fmt"

type Light int

const (
	Red Light = iota
	Green
	Yellow
)

func main() {
	light := Yellow
	light = (light + 1) % 3 // after 2 comes 0
	switch light {
	case Red:
		fmt.Println("stop")
	case Green:
		fmt.Println("go")
	default:
		fmt.Println("slow down")
	}
}
`,
      out: 'stop\n',
    },
  },
  arrange: {
    good: {
      before: prog`
package main

import "fmt"

type Student struct {
	name string
	mark int
}

func main() {`,
      lines: [
        '\tstudents := []Student{ {"Asha", 82}, {"Ravi", 74}, {"Meena", 80} }',
        '\tfor _, s := range students {',
        '\t\tif {{s.mark >= 80|s.mark > 80|mark >= 80}} {',
        '\t\t\tfmt.Println({{s.name|s.mark|s}})',
      ],
      after: prog`
		}
	}
}
`,
      out: 'Asha\nMeena\n',
    },
    box: {
      before: prog`
package main

import "fmt"

func main() {`,
      lines: [
        '\ttype Box struct {',
        '\t\twidth  int',
        '\t\theight int',
        '\t}',
        '\tb := Box{width: {{4|3}}, height: 3}',
        '\tb.{{width|height}} += 1',
        '\tfmt.Println({{b.width|width|Box.width}}, "x", b.height)',
      ],
      after: '}\n',
      free: [[1, 2]],
      out: '5 x 3\n',
    },
  },
  makes: {
    bigger: {
      idiom: 'Small structs go by value. An early `return b` needs no else.',
      starter: prog`
package main

import "fmt"

type Rect struct {
	width, height int
}

func bigger(a, b Rect) Rect {
	// hand back the one with the larger area
	return a
}

func main() {
	var a, b Rect
	fmt.Scan(&a.width, &a.height, &b.width, &b.height)
	r := bigger(a, b)
	fmt.Println(r.width, r.height)
}
`,
    },
    raised: {
      idiom: '`t := *s` copies the struct; then set the one field.',
      starter: prog`
package main

import "fmt"

type Student struct {
	name string
	mark int
}

func raised(s *Student) Student {
	// this changes the old student; make a new one instead
	s.mark += 5
	return *s
}

func main() {
	var s Student
	fmt.Scan(&s.name, &s.mark)
	t := raised(&s)
	fmt.Println(s.name, s.mark)
	fmt.Println(t.name, t.mark)
}
`,
    },
    top: {
      idiom: '`slices.MaxFunc` hands back the first best one.',
      starter: prog`
package main

import "fmt"

type Student struct {
	name string
	mark int
}

func top(students []Student) Student {
	// find the one with the highest mark
	return students[len(students)-1]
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
    },
    seconds: {
      idiom: '`switch light` needs no break: a case ends by itself.',
      starter: prog`
package main

import "fmt"

type Light int

const (
	Red Light = iota
	Green
	Yellow
)

func seconds(light Light) int {
	// 30 for Red, 25 for Green, 5 for Yellow
	return 0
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
    },
  },
  questions: {
    'rec-cp-who': { answer: 0, miss: ['', 'For that t would have to be a pointer.', 's keeps its record.', 't gets every field.'], explain: 'A struct is a value. All its fields are copied, and from then on the two go their own ways.' },
    'rec-out': { code: prog`
type Point struct{ x, y int }

p := Point{1, 3}
p.x += 7
fmt.Println(p.x + p.y)` },
    'rec-cp-out': { code: prog`
p := Point{1, 3}
q := p
q.x = 9
fmt.Println(p.x)`, answer: 1, explain: 'q := p copied both fields. The 9 goes into q, and p.x is still 1.' },
    'rec-cp-fn': { miss: ['The function changed only what it was given.', '', 'Nothing forbids it.'], answer: 1, explain: 'The function received a copy of the whole struct. To change the original, pass `&s`.' },
  },
}
export default pack
