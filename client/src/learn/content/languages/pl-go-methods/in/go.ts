import { GO_TRACE, goMain, goMistake, goOpen } from '../../gotrack'
import type { LangPack } from '../../pack'
import { prog } from '../../prog'

const RECT = 'type rect struct{ w, h int }'
const AREA = `${RECT}

func (r rect) area() int {
	return r.w * r.h
}`

/* Methods. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-go-me-method': prog`
type rect struct{ w, h int }

func (r rect) area() int { // @call
	return r.w * r.h         // @run
}

func main() {
	box := rect{{=w}, {=h}} // @start
	a := box.area()          // @call
	fmt.Println(a)            // @after
}
`,
    'pl-go-me-receiver': prog`
func (c counter) byValue() { // @value
	c.n++ // @addv
}

func (c *counter) byPointer() { // @ptr
	c.n++ // @addp
}

func main() {
	c := counter{{=n}} // @start
	c.byValue()        // @value
	c.byPointer()      // @callp,ptr
	fmt.Println(c.n)   // @after
}
`,
    'pl-go-me-types': prog`
type day int
func (d day) next() day { // @next
	return (d + 1) % 7      // @next
}
func (d day) free() bool { // @free
	return d >= 5            // @free
}
var d day = day(slices. // @start
	Index(names, "{=d}")) // @start
d = d.next()             // @next
fmt.Println(names[d], d.free()) // @free,after
`,
    'pl-go-me-make': prog`
type shop struct {
	price map[string]int
}
func newShop() *shop { // @make
	return &shop{        // @make
		map[string]int{}}  // @make
}
func (s *shop) add() {
	s.price["tea"] = 4 // @add
}
s := {=how} // @start,ready
s.add()   // @add
fmt.Println(s.price["tea"]) // @after
`,
  },
  syntax: {
    method: [
      'func ',
      ['(r rect)', 'the receiver: its name and its type'],
      ' ',
      ['area()', 'the name, then the other parameters'],
      ' ',
      ['int', 'what it gives back'],
      ' {\n\treturn ',
      ['r.w * r.h', 'use the receiver like any parameter'],
      '\n}\n\na := ',
      ['box.area()', 'box goes into r'],
    ],
    receivers: [
      'func ',
      ['(c counter)', 'gets a copy: good for reading'],
      ' show() string { … }\n\nfunc ',
      ['(c *counter)', 'gets the address: can change it'],
      ' up() {\n\t',
      ['c.n++', 'no star needed here: Go follows the pointer'],
      '\n}\n\n',
      ['c.up()', 'Go takes the address of c for you'],
    ],
    types: [
      'type ',
      ['day int', 'a new type, with a number inside'],
      '\ntype ',
      ['marks []int', 'also from slices, maps or functions'],
      '\n\nfunc (d day) ',
      ['String() string', 'Println uses this method to print a day'],
      ' {\n\treturn names[d]\n}\n\nd := ',
      ['day(3)', 'an int becomes a day'],
      '\nn := ',
      ['int(d)', 'and back'],
    ],
    new: [
      'func ',
      ['newShop(name string) *shop', 'by custom: new, and the name of the type'],
      ' {\n\treturn ',
      ['&shop{', 'makes the shop and gives its address'],
      '\n\t\tname:  name,\n\t\t',
      ['price: map[string]int{},', 'a map must be made before you write into it'],
      '\n\t}\n}\n\ns := ',
      ['newShop("Asha")', 'an ordinary call'],
    ],
  },
  bridge: {},
  labs: {
    chain: {
      code: goMain([], `	box := rect{3, 4}
	fmt.Println(box.double().area())
	fmt.Println(box)
`, `${AREA}

func (r rect) double() rect {
	return rect{r.w * 2, r.h * 2}
}`),
      out: '48\n{3 4}\n',
    },
    mixed: {
      code: goMain([], `	var c counter
	c.up()
	c.peek()
	c.up()
	fmt.Println(c.n)
`, `type counter struct{ n int }

func (c *counter) up()  { c.n++ }
func (c counter) peek() { c.n++ }`),
      out: '2\n',
    },
    units: {
      code: goMain([], `	var a metre = 2
	var b foot = 10
	// a + b does not compile, so convert b first
	fmt.Println(a + b.metres())
`, `type metre float64
type foot float64

func (f foot) metres() metre {
	return metre(f * 0.3048)
}`),
      out: '5.048\n',
    },
    zero: {
      code: goMain(['strings'], `	var b strings.Builder
	b.WriteString("go")
	fmt.Println(b.Len(), b.String())
`),
      out: '2 go\n',
    },
  },
  breaks: {
    'no-dot': goMistake({
      code: goMain([], `	box := rect{3, 4}
	fmt.Println(area(box))
`, AREA),
      at: 'area(box)',
      kind: 'compile',
      shows: 'main.go:13:14: undefined: area\n',
      match: 'undefined: area',
      why: 'area is a method of rect. There is no function with that name on its own.',
      fix: [['area(box)', 'box.area()']],
      out: '12\n',
    }),
    lost: goMistake({
      code: goMain([], `	a := account{}
	a.pay(50)
	fmt.Println(a.money)
`, `type account struct{ money int }

func (a account) pay(n int) {
	a.money += n
}`),
      at: '(a account)',
      kind: 'wrong',
      shows: '0\n',
      why: 'pay got a copy of the account. The 50 went into the copy, and the copy is gone.',
      fix: [['(a account)', '(a *account)']],
      out: '50\n',
    }),
    endless: goMistake({
      code: goMain([], `	var p price = 4.5
	fmt.Println(p)
`, `type price float64

func (p price) String() string {
	return fmt.Sprintf("%.2v Rs", p)
}`),
      at: 'Sprintf',
      kind: 'runtime',
      shows: 'runtime: goroutine stack exceeds 1000000000-byte limit\nfatal error: stack overflow\n',
      match: 'stack overflow',
      why: 'To print p with %v, Sprintf calls p.String(). That calls Sprintf again, and so on, until the stack is full.',
      fix: [['"%.2v Rs", p', '"%.2f Rs", float64(p)']],
      out: '4.50 Rs\n',
    }),
    'nil-map': goMistake({
      code: goMain([], `	v := &votes{}
	v.add("asha")
	fmt.Println(v.count["asha"])
`, `type votes struct {
	count map[string]int
}

func newVotes() *votes {
	return &votes{count: map[string]int{}}
}

func (v *votes) add(name string) {
	v.count[name]++
}`),
      at: '&votes{}',
      kind: 'runtime',
      shows: `panic: assignment to entry in nil map${GO_TRACE}`,
      match: 'assignment to entry in nil map',
      why: '&votes{} leaves the map at nil. The panic comes in add, but the cause is where v was made.',
      fix: [['&votes{}\n', 'newVotes()\n']],
      out: '1\n',
    }),
  },
  arrange: {
    light: {
      before: 'package main\n\nimport "fmt"\n\ntype light struct {\n\ton bool\n\tn  int\n}\n',
      lines: ['func (l {{*light|light}}) press() {', '\tl.on = {{!l.on|l.on}}', '\tl.n{{++| = 0}}', '}'],
      after: '\nfunc main() {\n\tvar l light\n\tl.press()\n\tfmt.Println(l.on, l.n)\n}',
      out: 'true 1\n',
      free: [[1, 2]],
    },
    sum: {
      before: 'package main\n\nimport "fmt"\n\ntype marks []int\n',
      lines: ['func (m {{marks|int}}) average() int {', '\tsum := 0', '\tfor _, x := range {{m|marks}} {', '\t\tsum += x', '\t}', '\treturn sum / {{len(m)|m}}', '}'],
      after: '\nfunc main() {\n\tfmt.Println(marks{7, 10, 7}.average())\n}',
      out: '8\n',
    },
  },
  makes: {
    fits: {
      idiom: 'Both rectangles are only read, and they are small. So two values are right, no pointers.',
      starter: goMain([], `	var a, b rect
	fmt.Scan(&a.w, &a.h, &b.w, &b.h)
	fmt.Println(a.fits(b))
`, `${RECT}

func (r rect) fits(big rect) bool {
	return true // your code here
}`),
    },
    stack: {
      idiom: '`pop() (int, bool)` is the Go way to say “maybe nothing”, like the second result of a map.',
      starter: goMain([], `	var s stack
	for {
		w := ""
		if _, err := fmt.Scan(&w); err != nil {
			break
		}
		// your code here: a number, or "-"
		fmt.Println(w, len(s.items))
	}
`, `type stack struct {
	items []int
}`),
    },
    clock: {
      idiom: 'With a String method, `fmt.Println(c)` is enough. Nobody calls String by hand.',
      starter: goMain([], `	start, step := 0, 0
	fmt.Scan(&start)
	c := clock(start)
	for {
		if _, err := fmt.Scan(&step); err != nil {
			break
		}
		// your code here
		fmt.Println(c)
	}
`, 'type clock int'),
    },
    limits: {
      idiom: 'A method that returns a bool reads well in an if: `if b.put(w) { … }`.',
      starter: goMain([], `	limit, w := 0, 0
	fmt.Scan(&limit)
	// your code here: b := newBag(limit)
	for {
		if _, err := fmt.Scan(&w); err != nil {
			break
		}
		fmt.Println(w)
	}
`, 'type bag struct{ limit, total int }'),
    },
  },
}
export default pack
