import { GO_LINE, goMain, goMistake } from '../../gotrack'
import type { LangPack } from '../../pack'
import { prog } from '../../prog'

const JOB = `func job(n int) int {
	if n < 0 {
		panic("negative")
	}
	return 100 / n
}`

/* defer, panic and recover. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-go-de-order': prog`
func main() {         // @start
	for _, w := range strings.
		Fields("{=w}") {
		defer fmt.Println(w) // @defer
	}
	fmt.Println("end")  // @end
}                     // @out,after
`,
    'pl-go-de-args': prog`
func main() {
	x := {=x}              // @start
	defer fmt.Println(x) // @one,outp
	defer func() {       // @two
		fmt.Println(x)     // @outf
	}()                  // @two
	x += 10              // @change
}                      // @after
`,
    'pl-go-de-panic': prog`
func take(i int) string {
	return shelf[i]      // @take,look
}
func visit() {
	defer closeDoor()    // @visit,def
	x := take({=i})        // @down
	fmt.Println(x)       // @print
}
func main() {
	visit()              // @start,main,after
}
`,
    'pl-go-de-recover': prog`
func share(n int) (   // @call
	each int, err error) { // @call
	defer func() {
		r := recover()     // @catch
		if r != nil {      // @catch
			err = errors.New( // @catch
				"no one there") // @catch
		}
	}()
	each = 12 / n // @run
	return
}
fmt.Println(share({=n})) // @start,after
`,
  },
  syntax: {
    defer: [
      'f, err := os.Open("a.txt")\nif err != nil {\n\treturn err\n}\n',
      ['defer', 'not now, but when this function ends'],
      ' ',
      ['f.Close()', 'a call, with its brackets'],
      '\n\n// … read, and return ',
      ['wherever you like', 'the file is closed at each return'],
    ],
    closure: [
      'defer fmt.Println(',
      ['n', 'is read now'],
      ')\n\n',
      ['defer func() {', 'a function without a name, for the end'],
      '\n\tfmt.Println(',
      ['n', 'is read at the end'],
      ')\n}',
      ['()', 'calls it; do not leave this out'],
    ],
    panic: [
      ['return fmt.Errorf("no file %s", name)', 'can happen: tell the caller'],
      '\n\n',
      ['panic("price below zero")', 'must never happen: stop'],
      '\n\n',
      ['shelf[9]', 'Go panics by itself: no such place'],
      '\n',
      ['x / 0', 'also a panic, for whole numbers'],
      '\n',
      ['p.name', 'also, if the pointer p is nil'],
    ],
    recover: [
      'func share(n int) (',
      ['each int, err error', 'named, so that the deferred function can set them'],
      ') {\n\t',
      ['defer func() {', 'must be deferred, or it does nothing'],
      '\n\t\tif ',
      ['r := recover()', 'what panic was given; nil if there was none'],
      '; r != nil {\n\t\t\t',
      ['err = fmt.Errorf("share: %v", r)', 'the caller gets an ordinary error'],
      '\n\t\t}\n\t}()\n\t…\n}',
    ],
  },
  bridge: {},
  labs: {
    abc: {
      code: goMain([], `	fmt.Print("a")
	defer fmt.Print("b")
	fmt.Print("c")
`),
      out: 'acb',
    },
    'three-funcs': {
      code: goMain([], `	for i := range 3 {
		defer func() { fmt.Print(i) }()
	}
`),
      out: '210',
    },
    exit: {
      code: goMain(['os'], `	defer fmt.Println("bye")
	fmt.Println("hi")
	os.Exit(0)
`),
      out: 'hi\n',
    },
    'no-panic': {
      code: goMain([], `	defer func() {
		fmt.Println(recover())
	}()
	fmt.Println("all is well")
`),
      out: 'all is well\n<nil>\n',
    },
  },
  breaks: {
    doors: goMistake({
      code: goMain([], `	for i := 1; i <= 2; i++ {
		fmt.Println("open", i)
		defer fmt.Println("close", i)
	}
`),
      at: 'defer',
      kind: 'wrong',
      shows: 'open 1\nopen 2\nclose 2\nclose 1\n',
      why: 'defer waits for the end of main, not for the end of the round. So both doors stay open until then.',
      fix: [['	for i := 1; i <= 2; i++ {\n		fmt.Println("open", i)\n		defer fmt.Println("close", i)\n	}\n}', '	for i := 1; i <= 2; i++ {\n		visit(i)\n	}\n}\n\nfunc visit(i int) {\n	fmt.Println("open", i)\n	defer fmt.Println("close", i)\n}']],
      out: 'open 1\nclose 1\nopen 2\nclose 2\n',
    }),
    count: goMistake({
      code: goMain([], `	n := 0
	defer fmt.Println("found", n)
	for _, w := range []string{"tea", "go", "egg", "go"} {
		if w == "go" {
			n++
		}
	}
`),
      at: 'defer',
      kind: 'wrong',
      shows: 'found 0\n',
      why: 'The argument n was read when the defer ran. At that moment it was still 0.',
      fix: [['	defer fmt.Println("found", n)', '	defer func() { fmt.Println("found", n) }()']],
      out: 'found 2\n',
    }),
    average: goMistake({
      code: goMain([], `	fmt.Println(average([]int{}))
`, `func average(xs []int) int {
	sum := 0
	for _, x := range xs {
		sum += x
	}
	return sum / len(xs)
}`),
      at: 'sum / len(xs)',
      kind: 'runtime',
      shows: 'panic: runtime error: integer divide by zero\n',
      match: 'integer divide by zero',
      why: 'len(xs) is 0 here, and a whole number cannot be divided by 0. An empty list can happen, so it deserves an error.',
      fix: [['	fmt.Println(average([]int{}))', '	avg, err := average([]int{})\n	if err != nil {\n		fmt.Println(err)\n		return\n	}\n	fmt.Println(avg)'], ['(xs []int) int {', '(xs []int) (int, error) {'], ['	return sum / len(xs)', '	if len(xs) == 0 {\n		return 0, fmt.Errorf("no numbers")\n	}\n	return sum / len(xs), nil']],
      out: 'no numbers\n',
    }),
    unnamed: goMistake({
      code: goMain([], `	fmt.Println(work())
`, `func work() error {
	var err error
	defer func() {
		if r := recover(); r != nil {
			err = fmt.Errorf("caught %v", r)
		}
	}()
	job()
	return err
}

func job() { panic("oops") }`),
      at: ['func work() error', 'var err error'],
      kind: 'wrong',
      shows: '<nil>\n',
      why: 'The panic was caught, but err is only a local variable. The result has no name, so it stays nil.',
      fix: [['func work() error {\n	var err error\n', 'func work() (err error) {\n']],
      out: 'caught oops\n',
    }),
  },
  arrange: {
    trace: {
      before: 'package main\n\nimport "fmt"\n',
      lines: ['func trace(name string) func() {', '\tfmt.Println("in", name)', '\treturn {{func()|}} { fmt.Println("out", name) }', '}', 'func work() {', '\tdefer trace("work"){{()|}}', '\tfmt.Println("working")', '}'],
      after: '\nfunc main() {\n\twork()\n}',
      out: 'in work\nworking\nout work\n',
    },
    safe: {
      before: 'package main\n\nimport "fmt"\n',
      lines: ['func safe(f func()) ({{err error|error}}) {', '\tdefer func() {', '\t\tif r := {{recover()|panic(f)}}; r != nil {', '\t\t\terr = fmt.Errorf("stopped: %v", r)', '\t\t}', '\t}()', '\tf()', '\treturn {{nil|f}}', '}'],
      after: '\nfunc main() {\n\tfmt.Println(safe(func() {}))\n\tfmt.Println(safe(func() { panic("too hot") }))\n}',
      out: '<nil>\nstopped: too hot\n',
    },
  },
  makes: {
    tags: {
      idiom: 'defer in a loop is right only if everything may stay open until the function ends.',
      starter: goMain([], `	for w := ""; ; {
		if _, err := fmt.Scan(&w); err != nil {
			break
		}
		// your code here
		fmt.Println(w)
	}
`),
    },
    report: {
      idiom: 'One defer at the top replaces the same line before every return.',
      starter: goMain([], `	fmt.Println(sum())
`, `func sum() int {
	total := 0
	for x := 0; ; {
		if _, err := fmt.Scan(&x); err != nil {
			break
		}
		if x > 100 {
			return -1
		}
		total += x
	}
	return total
}`),
    },
    at: {
      idiom: 'Bad place first and out, then the good way: `return xs[i], nil`.',
      starter: goMain(['bufio', 'os', 'strings'], `	xs, places := line[int](), line[int]()
	for _, i := range places {
		fmt.Println(xs, i) // your code here
	}
`, GO_LINE),
    },
    jobs: {
      idiom: 'One small function per unit of work: then defer and recover belong to exactly that unit.',
      starter: goMain([], `	for n := 0; ; {
		if _, err := fmt.Scan(&n); err != nil {
			break
		}
		fmt.Println(job(n)) // your code here
	}
`, JOB),
    },
  },
}
export default pack
