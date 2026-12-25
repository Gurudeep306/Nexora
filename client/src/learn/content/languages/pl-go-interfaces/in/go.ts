import { goMain, goMistake, goOpen } from '../../gotrack'
import type { LangPack } from '../../pack'
import { prog } from '../../prog'

const SHAPES = `type shape interface{ area() int }

type square struct{ side int }

func (q square) area() int { return q.side * q.side }`
const RECT = `${SHAPES}

type rect struct{ w, h int }

func (r rect) area() int { return r.w * r.h }`

/* Interfaces. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-go-if-satisfy': prog`
type shape interface { // @start
	area() int           // @start
	sides() int          // @start
}
func (q square) area() int  // @area
func (q square) sides() int // @sides
func (c circle) area() int  // @area

var s shape = {=x} // @sides,err
fmt.Println(s.area(), // @after
	s.sides())       // @after
`,
    'pl-go-if-inside': prog`
var s shape          // @start
total := 0
for _, s = range []shape{ // @loop
	square{{=a}}, circle{{=b}}} {
	total += s.area() // @call
}
fmt.Println(total)   // @after
`,
    'pl-go-if-errors': prog`
type noStock struct{ more int }
func (e noStock) Error() string { // @print
	return fmt.Sprint(  // @print
		e.more, " too many") // @print
}
func buy(n int) error {
	if n > 3 {          // @check
		return noStock{n - 3} // @bad
	}
	return nil          // @good
}
// in main:           @start
err := buy({=n})      // @check
if err != nil {       // @test
	fmt.Println(err)    // @print
	return
}
fmt.Println("thank you") // @fine
`,
    'pl-go-if-switch': prog`
n := 0
for _, v := range []any{
	{=v}} { // @start
	switch x := v.(type) {
	case int:
		n += x      // @int
	case string:
		n += len(x) // @str
	default:      // @def
	}
}
fmt.Println(n) // @after
`,
    'pl-go-if-nil': prog`
func check(n int) error {
	var p *oops   // @start
	if n < 0 {    // @check
		p = &oops{} // @check
	}
	return p      // @ret
}
// in main:
err := check({=n})  // @ret
if err != nil {   // @test
	fmt.Println("failed") // @test,after
}
`,
  },
  syntax: {
    interface: [
      'type ',
      ['shape interface', 'a list of methods, no code'],
      ' {\n\t',
      ['area() int', 'whoever has this fits'],
      '\n}\n\ntype square struct{ side int }\n\nfunc (q square) ',
      ['area() int', 'now square fits, without saying so'],
      ' { … }\n\n',
      ['var s shape = square{3}', 's can hold anything that fits'],
    ],
    values: [
      'shapes := ',
      ['[]shape{square{3}, circle{2}}', 'different types in one slice'],
      '\nfor _, s := range shapes {\n\ttotal += ',
      ['s.area()', 'the type inside s decides which one runs'],
      '\n}\n\nfunc print(',
      ['w io.Writer', 'a file, a buffer, the screen: all fit'],
      ', …) { … }',
    ],
    error: [
      'type noStock struct{ ',
      ['more int', 'what the caller may want to know'],
      ' }\n\nfunc (e noStock) ',
      ['Error() string', 'this makes it an error'],
      ' { … }\n\nfunc buy(n int) ',
      ['error', 'nil means that all is well'],
      ' {\n\treturn ',
      ['noStock{n - 3}', 'it fits, so it may be returned'],
      '\n}\n\nvar ',
      ['errEmpty = errors.New("empty")', 'enough if a text will do'],
    ],
    switch: [
      ['s, ok := v.(string)', 'is there a string in v? ok says so'],
      '\n\nswitch ',
      ['x := v.(type)', 'only allowed in a switch'],
      ' {\ncase ',
      ['int', 'here x is an int'],
      ':\ncase ',
      ['[]any', 'here x is a slice'],
      ':\ncase ',
      ['nil', 'v is empty'],
      ':\n',
      ['default', 'any other type'],
      ':\n}',
    ],
    nil: [
      'func check(n int) ',
      ['error', 'not *oops: say error'],
      ' {\n\tif n < 0 {\n\t\treturn ',
      ['&oops{}', 'the bad case, at once'],
      '\n\t}\n\t',
      ['return nil', 'the word itself: no type, no value'],
      '\n}',
    ],
  },
  bridge: {},
  labs: {
    write: {
      code: goMain([], `	var c counter
	fmt.Fprint(&c, "hello")
	fmt.Fprint(&c, "go")
	fmt.Println(c)
`, `type counter int

func (c *counter) Write(p []byte) (int, error) {
	*c += counter(len(p))
	return len(p), nil
}`),
      out: '7\n',
    },
    copied: {
      code: goMain([], `	q := square{3}
	var s shape = q
	q.side = 10
	fmt.Println(s.area())
`, SHAPES),
      out: '9\n',
    },
    'same-text': {
      code: goMain(['errors'], `	a := errors.New("no egg")
	b := errors.New("no egg")
	fmt.Println(a == b)
	fmt.Println(a.Error() == b.Error())
`),
      out: 'false\ntrue\n',
    },
    'comma-ok': {
      code: goMain([], `	var v any = 7
	s, ok := v.(string)
	fmt.Printf("%q %v\\n", s, ok)
	n, ok := v.(int)
	fmt.Println(n, ok)
`),
      out: '"" false\n7 true\n',
    },
    'one-one': {
      code: goMain([], `	var a, b any = 1, 1.0
	fmt.Println(a == b)
	fmt.Printf("%T %T\\n", a, b)
`),
      out: 'false\nint float64\n',
    },
  },
  breaks: {
    star: goMistake({
      code: goMain([], `	var s speaker = dog{"woof"}
	fmt.Println(s.speak())
`, `type speaker interface{ speak() string }

type dog struct{ sound string }

func (d *dog) speak() string { return d.sound }`),
      at: 'var s speaker',
      kind: 'compile',
      shows: 'main.go:12:18: cannot use dog{…} (value of struct type dog) as speaker value in variable declaration: dog does not implement speaker (method speak has pointer receiver)\n',
      match: 'dog does not implement speaker (method speak has pointer receiver)',
      why: 'speak belongs to *dog, the pointer. So a dog does not have it, but &dog does.',
      fix: [['dog{"woof"}', '&dog{"woof"}']],
      out: 'woof\n',
    }),
    field: goMistake({
      code: goMain([], `	var s shape = square{3}
	fmt.Println(s.side)
`, SHAPES),
      at: 's.side)',
      kind: 'compile',
      shows: 'main.go:13:16: s.side undefined (type shape has no field or method side)\n',
      match: 's.side undefined (type shape has no field or method side)',
      why: 's is a shape, and a shape promises only area(). It might hold a circle, which has no side.',
      fix: [['	fmt.Println(s.side)', '	if q, ok := s.(square); ok {\n		fmt.Println(q.side)\n	}']],
      out: '3\n',
    }),
    wrapped: goMistake({
      code: goMain(['errors'], `	err := take()
	if err == errEmpty {
		fmt.Println("buy more")
	} else {
		fmt.Println("other problem:", err)
	}
`, `var errEmpty = errors.New("empty")

func take() error {
	return fmt.Errorf("egg box: %w", errEmpty)
}`),
      at: 'err == errEmpty',
      kind: 'wrong',
      shows: 'other problem: egg box: empty\n',
      why: 'take made a new error and put errEmpty inside. == sees only the outer one.',
      fix: [['err == errEmpty', 'errors.Is(err, errEmpty)']],
      out: 'buy more\n',
    }),
    sure: goMistake({
      code: goMain([], `	var v any = 7
	n := v.(float64)
	fmt.Println(n * 2)
`),
      at: 'v.(float64)',
      kind: 'runtime',
      shows: 'panic: interface conversion: interface {} is int, not float64\n\ngoroutine 1 [running]:\nmain.main()\nexit status 2\n',
      match: 'interface conversion: interface {} is int, not float64',
      why: 'v.(float64) claims that a float64 is inside. It is an int, and Go does not convert it.',
      fix: [['v.(float64)', 'v.(int)']],
      out: '14\n',
    }),
    'always-failed': goMistake({
      code: goMain([], `	var err error = check(4)
	if err != nil {
		fmt.Println("failed")
		return
	}
	fmt.Println("ok")
`, `type oops struct{}

func (o *oops) Error() string { return "oops" }

func check(n int) *oops {
	if n < 0 {
		return &oops{}
	}
	return nil
}`),
      at: ') *oops {',
      kind: 'wrong',
      shows: 'failed\n',
      why: 'check returns a *oops. Even its nil has that type, and err keeps the type. So err is not nil.',
      fix: [[') *oops {', ') error {']],
      out: 'ok\n',
    }),
  },
  arrange: {
    largest: {
      before: goOpen([], '\tshapes := []shape{square{3}, rect{2, 6}, square{1}}\n', RECT),
      lines: ['\tbest := 0', '\tfor _, s := range {{shapes|square}} {', '\t\tbest = {{max|min}}(best, s.{{area()|side}})', '\t}', '\tfmt.Println(best)'],
      after: '}',
      out: '12\n',
    },
    own: {
      before: 'package main\n\nimport "fmt"\n\ntype tooLong struct{ letters int }\n',
      lines: ['func (e tooLong) {{Error|String}}() string {', '\treturn fmt.Sprint({{e.letters|letters}}, " letters too long")', '}', 'func check(w string) {{error|string}} {', '\tif more := len(w) - 5; more > 0 {', '\t\treturn tooLong{more}', '\t}', '\treturn nil', '}'],
      after: '\nfunc main() {\n\tfmt.Println(check("tea"), check("biscuits"))\n}',
      out: '<nil> 3 letters too long\n',
    },
  },
  makes: {
    areas: {
      idiom: 'Go programmers often write the types first, and the interface only when a function needs it.',
      starter: goMain([], `	shapes := []shape{}
	for {
		kind := ""
		if _, err := fmt.Scan(&kind); err != nil {
			break
		}
		// your code here: read the numbers, append the shape
	}
	fmt.Println(len(shapes))
`, 'type shape interface{ area() int }'),
    },
    discounts: {
      idiom: 'Methods on `type percent int`: often a struct is not needed at all.',
      starter: goMain([], `	p, kind, n := 0, "", 0
	fmt.Scan(&p)
	for {
		if _, err := fmt.Scan(&kind, &n); err != nil {
			break
		}
		// your code here
	}
	fmt.Println(p)
`, 'type discount interface{ apply(p int) int }'),
    },
    ages: {
      idiom: 'Bad cases first, each with its own return. The good way stays at the left edge.',
      starter: goMain([], `	for age := 0; ; {
		if _, err := fmt.Scan(&age); err != nil {
			break
		}
		if err := check(age); err != nil {
			fmt.Println(err)
		} else {
			fmt.Println("ok")
		}
	}
`, `func check(age int) error {
	return nil // your code here
}`),
    },
    kinds: {
      idiom: 'If you know the shape of the JSON, a struct is better. `any` is for the unknown.',
      starter: goMain(['bufio', 'encoding/json', 'os'], `	in := bufio.NewScanner(os.Stdin)
	for in.Scan() {
		var v any
		json.Unmarshal(in.Bytes(), &v)
		// your code here
		fmt.Printf("%T\\n", v)
	}
`),
    },
    'long-words': {
      idiom: '`errors.Join` collects several errors into one. With no errors, it gives a real nil.',
      starter: goMain([], `	ws := []string{}
	for w := ""; ; {
		if _, err := fmt.Scan(&w); err != nil {
			break
		}
		ws = append(ws, w)
	}
	if err := check(ws); err != nil {
		fmt.Println(err)
	} else {
		fmt.Println("all fine")
	}
`, `func check(words []string) error {
	return nil // your code here
}`),
    },
  },
}
export default pack
