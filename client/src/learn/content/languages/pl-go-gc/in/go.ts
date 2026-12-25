import { GO_NUMS, GO_WORDS, goMain, goMistake, goOpen } from '../../gotrack'
import type { LangPack } from '../../pack'
import { prog } from '../../prog'

const MB = `// mb cleans up and says how many MB are still in use.
func mb() uint64 {
	runtime.GC()
	var m runtime.MemStats
	runtime.ReadMemStats(&m)
	return m.HeapAlloc >> 20
}`
const BOX = `type box struct {
	next *box
	data [8 << 20]byte
}`

/* Escape analysis and garbage collection. The boxes are 8 MB large, so that rounding to MB gives the same numbers everywhere. */
const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-go-gc-escape': prog`
type item struct {
	name  string
	price int
}
// in build:
s := item{"tea", 7}    // @look,make
return {=back}              // @back

// in main:
x := build()           // @start,after
`,
    'pl-go-gc-mark': prog`
a.next = things{b, c}  // @start,mark
d.next = things{e}
e.next = things{d}
held := {=root}              // @roots
runtime.GC()           // @found,after
`,
    'pl-go-gc-pace': prog`
// $ GOGC={=gogc} ./server   @start,goal
var keep = make([]byte, {=live}<<20)

func main() {
	for {
		answer()           // @grow,full
	}
}                      // @clean,after
`,
    'pl-go-gc-leak': prog`
func title() []byte {
	file := read()       // @start
	// title is a {=how}
	return keep(file[:2]) // @cut,drop
}
t := title()
runtime.GC()           // @gc,after
`,
  },
  syntax: {
    escape: [
      'p := ',
      ['&s', 'an address; if it leaves the function, s escapes'],
      '\n\n$ go build ',
      ['-gcflags=-m', 'print what goes to the heap, and why'],
      '\n',
      ['moved to heap: s', 'the answer for a variable that escapes'],
      '\n\n',
      ['testing.AllocsPerRun(100, f)', 'how often one call of f uses the heap'],
    ],
    measure: [
      ['runtime.GC()', 'clean now; only for tests like ours'],
      '\n\nvar m runtime.MemStats\nruntime.ReadMemStats(&m)\n',
      ['m.HeapAlloc', 'bytes in use on the heap'],
      '\n',
      ['x >> 20', 'divide by 1024 twice: from bytes to MB'],
    ],
    pace: [
      '$ ',
      ['GOGC=200', 'let the heap grow by 200 percent; 100 is normal'],
      ' ./server\n$ ',
      ['GOMEMLIMIT=450MiB', 'try to stay below this'],
      ' ./server\n\n',
      ['make([]int, 0, 1000)', 'ask for the room once, not many times'],
      '\n',
      ['xs[:0]', 'use the same array again'],
    ],
    'let-go': [
      ['slices.Clone(big[:2])', 'a small copy, and big can go'],
      '\n',
      ['queue[0] = nil', 'the array lets go of this one'],
      '\n',
      ['delete(m, key)', 'a map keeps a key until you delete it'],
    ],
  },
  bridge: {},
  labs: {
    allocs: {
      code: goMain(['testing'], `	inside := func() {
		x := 5
		p := &x
		*p++
	}
	kept := func() {
		x := 5
		global = &x
	}
	fmt.Println(testing.AllocsPerRun(100, inside))
	fmt.Println(testing.AllocsPerRun(100, kept))
`, 'var global *int'),
      out: '0\n1\n',
    },
    ring: {
      code: goMain(['runtime'], `	a, b := new(box), new(box)
	a.next, b.next = b, a
	first = a
	fmt.Println(mb())
	first = nil
	fmt.Println(mb())
`, `${BOX}

var first *box

${MB}`),
      out: '16\n0\n',
    },
    room: {
      code: goMain(['testing'], `	fill := func() {
		for i := range 1000 {
			xs = append(xs, i)
		}
	}
	room := testing.AllocsPerRun(100, func() {
		xs = make([]int, 0, 1000)
		fill()
	})
	none := testing.AllocsPerRun(100, func() {
		xs = nil
		fill()
	})
	fmt.Println(room, none > 5)
`, 'var xs []int'),
      out: '1 true\n',
    },
    'two-bytes': {
      code: goMain(['runtime'], `	file := make([]byte, 8<<20)
	title = file[:2]
	file = nil
	fmt.Println(len(title), mb())
`, `var title []byte

${MB}`),
      out: '2 8\n',
    },
  },
  breaks: {
    sum: goMistake({
      code: goMain(['testing'], `	xs := []int{4, 5, 6}
	fmt.Println(testing.AllocsPerRun(100, func() {
		out = total(xs)
	}))
`, `var out *int

func total(xs []int) *int {
	t := 0
	for _, x := range xs {
		t += x
	}
	return &t
}`),
      at: '	return &t',
      kind: 'wrong',
      shows: '1\n',
      why: 'The address of t leaves the function, so t has to go on the heap. A small result is better returned as a value.',
      fix: [['var out *int', 'var out int'], ['(xs []int) *int', '(xs []int) int'], ['return &t', 'return t']],
      out: '0\n',
    }),
    'still-seen': goMistake({
      code: goMain(['runtime'], `	now = new(box)
	seen = append(seen, now)
	now = nil
	fmt.Println(mb())
`, `${BOX}

var now *box
var seen []*box

${MB}`),
      at: '	now = nil',
      kind: 'wrong',
      shows: '8\n',
      why: 'now lets go, but the box is still in the list seen. As long as one way leads to it, it stays.',
      fix: [['	now = nil', '	now, seen = nil, nil']],
      out: '0\n',
    }),
    pieces: goMistake({
      code: goMain(['strings', 'testing'], `	n := testing.AllocsPerRun(100, func() { out = build() })
	fmt.Println(n <= 10)
`, `var out string

func build() string {
	s := ""
	for range 100 {
		s += "piece"
	}
	return strings.ToUpper(s)
}`),
      at: '		s += "piece"',
      kind: 'wrong',
      shows: 'false\n',
      why: 'A string cannot grow. Each += makes a new one and copies all that was there. The old ones are garbage. A Builder grows like a slice.',
      fix: [['	s := ""\n', '	var s strings.Builder\n'], ['		s += "piece"', '		s.WriteString("piece")'], ['ToUpper(s)', 'ToUpper(s.String())']],
      out: 'true\n',
    }),
    queue: goMistake({
      code: goMain(['runtime'], `	for range 2 {
		queue = queue[1:]
	}
	fmt.Println(mb())
	runtime.KeepAlive(queue)
`, `${BOX}

var queue = []*box{new(box), new(box), new(box)}

${MB}`),
      at: '		queue = queue[1:]',
      kind: 'wrong',
      shows: '24\n',
      why: 'queue is shorter, but the array is the same, and its first places still point to the boxes. Empty the place before you go on.',
      fix: [['		queue = queue[1:]', '		queue[0] = nil\n		queue = queue[1:]']],
      out: '8\n',
    }),
  },
  arrange: {
    mark: {
      before: `package main

import "fmt"

var links = map[string][]string{"main": {"a", "b"}, "a": {"b"}, "c": {"a"}}
var marked = map[string]bool{}
`,
      lines: ['func mark(x string) {', '\tif {{marked[x]|!marked[x]}} {', '\t\treturn', '\t}', '\tmarked[x] = true', '\tfor _, y := range links[x] {', '\t\tmark({{y|x}})'],
      after: `	}
}

func main() {
	mark("main")
	fmt.Println(len(marked))
}`,
      out: '3\n',
    },
    take: {
      before: `${goOpen(['runtime'], '', `${BOX}

var queue = []*box{new(box), new(box), new(box)}

${MB}

func take() *box {`).replace(/\n\nfunc main\(\) \{$/, '')}`,
      lines: ['\tfirst := queue[0]', '\tqueue[0] = {{nil|first}}', '\tqueue = queue[{{1:|:1}}]', '\treturn first'],
      after: `}

func main() {
	fmt.Println(take() != nil)
	fmt.Println(len(queue), queue[0] != nil, mb())
}`,
      out: 'true\n2 true 16\n',
    },
  },
  makes: {
    largest: { idiom: 'The library does it so too: a value and ok, as with a map.', starter: goMain([], `${GO_NUMS}	// your code here\n	fmt.Println(len(xs))\n`) },
    garbage: {
      idiom: 'marked as map[string]bool works well: a name that is not there gives false.',
      starter: goMain([], `	links := map[string][]string{}
	a, b := "", ""
	for {
		if _, err := fmt.Scan(&a, &b); err != nil {
			break
		}
		links[a] = append(links[a], b)
	}
	// your code here
	fmt.Println(links)
`),
    },
    'in-place': { idiom: 'slices.DeleteFunc does the same, and also clears the places at the end.', starter: goMain([], `${GO_NUMS}	// your code here\n	fmt.Println(xs, cap(xs))\n`) },
    cache: { idiom: 'Real stores often throw out what was not used for longest: LRU, least recently used.', starter: goMain([], `	k := 0\n	fmt.Scan(&k)\n${GO_WORDS}	// your code here\n	fmt.Println(k, ws)\n`) },
  },
}
export default pack
