import { goMain } from '../../gotrack'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  media: goMain([], `	for {
		kind, title, n := "", "", 0
		if _, err := fmt.Scan(&kind, &title, &n); err != nil {
			break
		}
		if kind == "book" {
			fmt.Println(book{item{title}, n})
		} else {
			fmt.Println(song{item{title}, n})
		}
	}
`, `type item struct{ title string }

type book struct {
	item
	pages int
}

func (b book) String() string {
	return fmt.Sprintf("%s, %d pages", b.title, b.pages)
}

type song struct {
	item
	seconds int
}

func (s song) String() string {
	return fmt.Sprintf("%s, %d:%02d", s.title, s.seconds/60, s.seconds%60)
}`),
  limited: goMain([], `	most, presses := 0, 0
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
}

func (l *limited) up() {
	if l.n < l.max {
		l.counter.up()
	}
}`),
  voices: goMain([], `	for {
		kind, name := "", ""
		if _, err := fmt.Scan(&kind, &name); err != nil {
			break
		}
		a := animal{name}
		switch kind {
		case "dog":
			say(dog{a})
		case "cat":
			say(cat{a})
		default:
			say(fish{a})
		}
	}
`, `type animal struct{ name string }

func (a animal) who() string   { return a.name }
func (a animal) sound() string { return "nothing" }

type dog struct{ animal }

func (d dog) sound() string { return "wuff" }

type cat struct{ animal }

func (c cat) sound() string { return "miau" }

type fish struct{ animal }

type speaker interface {
	who() string
	sound() string
}

func say(s speaker) {
	fmt.Println(s.who(), "says", s.sound())
}`),
  layers: goMain(['strings'], `	w, name := "", ""
	fmt.Scan(&w)
	var s speaker = word(w)
	for {
		if _, err := fmt.Scan(&name); err != nil {
			break
		}
		switch name {
		case "loud":
			s = loud{s}
		case "twice":
			s = twice{s}
		default:
			s = quote{s}
		}
	}
	fmt.Println(s.speak())
`, `type speaker interface{ speak() string }

type word string

func (w word) speak() string { return string(w) }

type loud struct{ speaker }

func (l loud) speak() string { return strings.ToUpper(l.speaker.speak()) }

type twice struct{ speaker }

func (t twice) speak() string {
	x := t.speaker.speak()
	return x + " " + x
}

type quote struct{ speaker }

func (q quote) speak() string { return fmt.Sprintf("%q", q.speaker.speak()) }`),
}
export default solutions
