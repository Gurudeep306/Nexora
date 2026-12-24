import { goMain, goMistake } from '../../gotrack'
import type { LangPack } from '../../pack'
import { prog } from '../../prog'

const DOG = `type animal struct{ name string }

type dog struct {
	animal
	tricks int
}`
const SPEAKER = `type speaker interface{ speak() string }

type dog struct{ sound string }

func (d dog) speak() string { return d.sound }`

/* Embedding. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-go-em-promote': prog`
type animal struct {
	name string // @inner
	legs int    // @inner
}
type dog struct { // @own
	animal     // no name  @own
	tricks int  // @own
}
d := dog{animal{"rex", 4}, 3} // @start
fmt.Println(d.{=x}) // @after
`,
    'pl-go-em-depth': prog`
type box struct { // @level1
	size int; note string // @level1
}
type text struct { // @level1
	color, note string // @level1
}
type button struct { // @start,level0
	box       // @start
	text      // @start
	id int    // @level0
}
fmt.Println(b.{=x}) // @after,err
`,
    'pl-go-em-parent': prog`
func (a animal) sound() string {
	return "…"         // @inner,sound
}
func (a animal) intro() { // @call
	fmt.Println("I say", // @call
		a.sound())       // @call
}
func (d dog) sound() string {
	return "{=s}"
}
d := dog{animal{}} // @start
d.intro()          // @call,after
`,
    'pl-go-em-wrap': prog`
type twice struct{ speaker }
type loud struct{ speaker }

func (t twice) speak() string {
	x := t.speaker.speak() // @twice
	return x + " " + x     // @two
}
func (l loud) speak() string {
	x := l.speaker.speak() // @loud
	return strings.ToUpper(x) // @big
}
s := loud{twice{dog{"{=w}"}}} // @start,dog
fmt.Println(s.speak()) // @after
`,
  },
  syntax: {
    embed: [
      'type dog struct {\n\t',
      ['animal', 'only a type: this part is embedded'],
      '\n\ttricks int\n}\n\nd := dog{',
      ['animal: animal{"rex", 4}', 'when you make one, name the part'],
      ', tricks: 3}\n',
      ['d.name', 'short for d.animal.name'],
      '\n',
      ['d.eat()', 'methods of animal work as well'],
    ],
    override: [
      'func (d dog) ',
      ['eat()', 'hides the eat of animal'],
      ' {\n\t',
      ['d.animal.eat()', 'the inner one can still be called'],
      '\n\tfmt.Println("wags its tail")\n}\n\n',
      ['d.eat()', 'the one of dog'],
    ],
    pass: [
      'type speaker interface{ sound() string }\n\nfunc intro(',
      ['s speaker', 'a dog, a cat, anyone with a sound'],
      ') {\n\tfmt.Println("I say", ',
      ['s.sound()', 'the type inside s decides'],
      ')\n}\n\nintro(',
      ['d', 'the whole dog, not only its animal'],
      ')',
    ],
    wrap: [
      'type loud struct{ ',
      ['speaker', 'an interface as a part: any speaker fits'],
      ' }\n\nfunc (l loud) speak() string {\n\ttext := ',
      ['l.speaker.speak()', 'ask the one inside'],
      '\n\treturn strings.ToUpper(text)\n}\n\nvar s speaker = ',
      ['loud{dog{"wuff"}}', 'the wrapper is a speaker too'],
    ],
  },
  bridge: {},
  labs: {
    'two-ways': {
      code: goMain([], `	d := dog{animal{"rex"}, 3}
	d.name = "max"
	fmt.Println(d.name, d.animal.name)
`, DOG),
      out: 'max max\n',
    },
    hidden: {
      code: goMain([], `	d := dog{animal{"mammal"}, "rex"}
	fmt.Println(d.name)
	fmt.Println(d.animal.name)
`, `type animal struct{ name string }

type dog struct {
	animal
	name string
}`),
      out: 'rex\nmammal\n',
    },
    'print-dog': {
      code: goMain([], `	d := dog{animal{"rex"}, 3}
	fmt.Println(d)
	fmt.Printf("%+v\\n", d)
`, DOG),
      out: '{{rex} 3}\n{animal:{name:rex} tricks:3}\n',
    },
    'count-bytes': {
      code: goMain(['io', 'os'], `	c := counted{Writer: os.Stdout}
	fmt.Fprintln(&c, "hi")
	fmt.Println(c.n)
`, `type counted struct {
	io.Writer
	n int
}

func (c *counted) Write(p []byte) (int, error) {
	c.n += len(p)
	return c.Writer.Write(p)
}`),
      out: 'hi\n3\n',
    },
  },
  breaks: {
    literal: goMistake({
      code: goMain([], `	d := dog{"rex", 3}
	fmt.Println(d.name, d.tricks)
`, DOG),
      at: 'dog{"rex"',
      kind: 'compile',
      shows: 'main.go:13:11: cannot use "rex" (untyped string constant) as animal value in struct literal\n',
      match: 'as animal value in struct literal',
      why: 'The first field of a dog is a whole animal, not a text. While you make a dog, you have to make the animal as well.',
      fix: [['dog{"rex", 3}', 'dog{animal{"rex"}, 3}']],
      out: 'rex 3\n',
    }),
    ambiguous: goMistake({
      code: goMain([], `	b := button{box{2}, label{5}}
	fmt.Println(b.id)
`, `type box struct{ id int }
type label struct{ id int }

type button struct {
	box
	label
}`),
      at: 'b.id',
      kind: 'compile',
      shows: 'main.go:15:16: ambiguous selector b.id\n',
      match: 'ambiguous selector b.id',
      why: 'box and label both have an id, on the same level. Go does not guess which one you mean.',
      fix: [['b.id', 'b.box.id']],
      out: '2\n',
    }),
    feed: goMistake({
      code: goMain([], `	d := dog{animal{"rex"}, 3}
	feed(d)
`, `${DOG}

func feed(a animal) {
	fmt.Println(a.name, "eats")
}`),
      at: '	feed(d)',
      kind: 'compile',
      shows: 'main.go:18:7: cannot use d (variable of struct type dog) as animal value in argument to feed\n',
      match: 'as animal value in argument to feed',
      why: 'A dog has an animal inside, but it is no animal. feed wants exactly that type.',
      fix: [['	feed(d)', '	feed(d.animal)']],
      out: 'rex eats\n',
    }),
    'empty-wrapper': goMistake({
      code: goMain(['strings'], `	var s speaker = loud{}
	fmt.Println(s.speak())
`, `${SPEAKER}

type loud struct{ speaker }

func (l loud) speak() string {
	return strings.ToUpper(l.speaker.speak())
}`),
      at: 'loud{}',
      kind: 'runtime',
      shows: 'panic: runtime error: invalid memory address or nil pointer dereference\n',
      match: 'nil pointer dereference',
      why: 'Nobody sits inside loud{}: its speaker is nil. The call inside has no one to ask.',
      fix: [['loud{}', 'loud{dog{"wuff"}}']],
      out: 'WUFF\n',
    }),
  },
  arrange: {
    introduce: {
      before: 'package main\n\nimport "fmt"\n\ntype animal struct{}\n\nfunc (a animal) sound() string { return "nothing" }\n\ntype speaker interface{ sound() string }\n\ntype dog struct{ animal }\n',
      lines: ['func (d {{dog|animal}}) sound() string {', '\treturn "wuff"', '}', 'func intro(s {{speaker|animal}}) {', '\tfmt.Println("I say", s.sound())', '}'],
      after: '\nfunc main() {\n\tintro(dog{})\n}',
      out: 'I say wuff\n',
    },
    marked: {
      before: `package main\n\nimport "fmt"\n\n${SPEAKER}\n`,
      lines: ['type marked struct{ {{speaker|sound}} }', 'func (m marked) {{speak|marked}}() string {', '\ttext := m.{{speaker.speak|speak}}()', '\treturn "<" + text + ">"', '}'],
      after: '\nfunc main() {\n\tvar s speaker = marked{dog{"wuff"}}\n\tfmt.Println(s.speak())\n}',
      out: '<wuff>\n',
    },
  },
  makes: {
    media: {
      idiom: 'If only one field is shared, many would simply write it twice. Embed when methods come along.',
      starter: goMain([], `	for {
		kind, title, n := "", "", 0
		if _, err := fmt.Scan(&kind, &title, &n); err != nil {
			break
		}
		// your code here
		fmt.Println(kind, title, n)
	}
`, 'type item struct{ title string }'),
    },
    limited: {
      idiom: 'Hide a method, do something more, then call the inner one: that is how Go extends a type.',
      starter: goMain([], `	most, presses := 0, 0
	fmt.Scan(&most, &presses)
	l := limited{max: most}
	for range presses {
		l.up()
		fmt.Println(l.n)
	}
`, `type counter struct{ n int }

func (c *counter) up() { c.n++ }

type limited struct {
	counter
	max int
}`),
    },
    voices: {
      idiom: 'Embedding for what is the same, an interface for what is different.',
      starter: goMain([], `	for {
		kind, name := "", ""
		if _, err := fmt.Scan(&kind, &name); err != nil {
			break
		}
		// your code here
		fmt.Println(animal{name}.sound())
	}
`, `type animal struct{ name string }

func (a animal) sound() string { return "nothing" }`),
    },
    layers: {
      idiom: 'For wrappers with one method, a function that takes and returns a function is even shorter.',
      starter: goMain([], `	w, name := "", ""
	fmt.Scan(&w)
	var s speaker = word(w)
	for {
		if _, err := fmt.Scan(&name); err != nil {
			break
		}
		// your code here
	}
	fmt.Println(s.speak())
`, `type speaker interface{ speak() string }

type word string

func (w word) speak() string { return string(w) }`),
    },
  },
}
export default pack
