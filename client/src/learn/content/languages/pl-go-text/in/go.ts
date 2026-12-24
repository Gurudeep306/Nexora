import { GO_TODO, goImports, goMain, goMistake, goOpen } from '../../gotrack'
import type { LangPack } from '../../pack'
import { prog } from '../../prog'

const LINES = goMain(['bufio', 'os'], `	in := bufio.NewScanner(os.Stdin)
	for in.Scan() {
		line := in.Text()
		// your code here
		fmt.Println(line)
	}
`)
const WORDS = goMain([], `	w := ""
	for {
		if _, err := fmt.Scan(&w); err != nil {
			break
		}
		// your code here
		fmt.Println(w)
	}
`)

/* strings, strconv and fmt. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-go-tx-runes': prog`
s := "{=s}"           // @start
fmt.Println(len(s)) // @len
for i, c := range s { // @rune
	fmt.Println(i, string(c)) // @rune
}
// i is a place, c a rune  @after
`,
    'pl-go-tx-cut': prog`
s := "{=s}"           // @start
k, v, ok := strings.Cut( // @look,cut
	s, "=")             // @look,cut
fmt.Printf("%q %q %v\n", // @after
	k, v, ok)           // @after
`,
    'pl-go-tx-parse': prog`
n, err := strconv.ParseInt( // @start
	"{=s}", // text  @digit,stop
	10,    // base
	8)     // bits
fmt.Println(n, err == nil) // @after
`,
    'pl-go-tx-verbs': prog`
fmt.Printf(
	"%-6s|%7.2f|%03d\n", // @start
	"{=w}", // @s
	{=p}, // @f
	7)     // @d
// one line comes out   @after
`,
  },
  syntax: {
    runes: [
      ['len(s)', 'how many bytes'],
      '\n',
      ['s[0]', 'the first byte, a number'],
      '\nfor ',
      ['i, c', 'the place, and the letter as a rune'],
      ' := range s {\n\tfmt.Println(i, ',
      ['string(c)', 'the rune as a text'],
      ')\n}\n',
      ['r := []rune(s)', 'one item for each letter'],
      '\n',
      ["'é'", 'single quotes: one rune, not a text'],
    ],
    strings: [
      ['strings.Fields(s)', 'the words; any number of spaces between them'],
      '\n',
      ['strings.Split(s, ",")', 'cuts at every comma'],
      '\n',
      ['strings.TrimSpace(s)', 'without spaces at both ends'],
      '\n',
      ['strings.TrimSuffix(s, ".go")', 'without this ending, if it is there'],
      '\n',
      ['strings.Join(ws, ", ")', 'one text, with a comma between the items'],
    ],
    strconv: [
      'n, err := ',
      ['strconv.Atoi("42")', 'text to int; err if it is none'],
      '\ns := ',
      ['strconv.Itoa(42)', 'int to text'],
      '\nx, err := strconv.ParseInt("ff", ',
      ['16', 'the base: here hexadecimal'],
      ', ',
      ['64', 'how many bits it has to fit into'],
      ')\nf, err := ',
      ['strconv.ParseFloat("4.5", 64)', 'text to float64'],
    ],
    verbs: [
      ['%v', 'any value, in its usual form'],
      '\n',
      ['%+v', 'a record with the names of its fields'],
      '\n',
      ['%q', 'a text with quotes'],
      '\n',
      ['%T', 'the type of the value'],
      '\n',
      ['%6.2f', '6 wide, 2 digits after the point'],
      '\n',
      ['%-8s', '8 wide, on the left'],
      '\n',
      ['%%', 'one real percent sign'],
    ],
  },
  bridge: {},
  labs: {
    'one-byte': {
      code: goMain([], `	s := "Go"
	fmt.Println(s[0])
	fmt.Println(string(s[0]))
`),
      out: '71\nG\n',
    },
    'empty-split': {
      code: goMain(['strings'], `	a := strings.Split("", ",")
	b := strings.Fields("")
	fmt.Println(len(a), len(b))
`),
      out: '1 0\n',
    },
    'sixty-five': {
      code: goMain(['strconv'], `	a := string(rune(65))
	b := strconv.Itoa(65)
	fmt.Println(a, b)
`),
      out: 'A 65\n',
    },
    'percent-v': {
      code: goMain([], `	s := student{"asha", 11}
	fmt.Printf("%v\\n", s)
	fmt.Printf("%+v\\n", s)
	fmt.Printf("%T\\n", s)
`, `type student struct {
	name string
	age  int
}`),
      out: '{asha 11}\n{name:asha age:11}\nmain.student\n',
    },
  },
  breaks: {
    'first-letter': goMistake({
      code: goMain([], `	s := "élan"
	first := s[:1]
	fmt.Printf("%q\\n", first)
`),
      at: 's[:1]',
      kind: 'wrong',
      shows: '"\\xc3"\n',
      why: 'The slice took one byte, and an é has two. What came out is half a letter.',
      fix: [['s[:1]', 'string([]rune(s)[:1])']],
      out: '"é"\n',
    }),
    logo: goMistake({
      code: goMain(['strings'], `	file := "logo.go"
	name := strings.TrimRight(file, ".go")
	fmt.Println(name)
`),
      at: 'TrimRight',
      kind: 'wrong',
      shows: 'l\n',
      why: 'TrimRight takes a set of letters. It removes every g, o and dot from the end until another letter comes.',
      fix: [['TrimRight', 'TrimSuffix']],
      out: 'logo\n',
    }),
    space: goMistake({
      code: goMain(['strconv'], `	text := "12 "
	n, _ := strconv.Atoi(text)
	fmt.Println(n + 1)
`),
      at: 'strconv.Atoi',
      kind: 'wrong',
      shows: '1\n',
      why: 'The space makes the text no number. Atoi said so, but the _ threw the error away, and n is 0.',
      fix: [goImports(['strconv'], ['strconv', 'strings']), ['	n, _ := strconv.Atoi(text)', '	n, err := strconv.Atoi(strings.TrimSpace(text))\n	if err != nil {\n		fmt.Println(err)\n		return\n	}']],
      out: '13\n',
    }),
    'wrong-verb': goMistake({
      code: goMain([], `	count := "7"
	fmt.Printf("%d items\\n", count)
`),
      at: 'Printf',
      kind: 'wrong',
      shows: '%!d(string=7) items\n',
      why: '%d wants a whole number, but count is a text. Printf does not stop. It writes the mistake into the output.',
      fix: [['%d', '%s']],
      out: '7 items\n',
    }),
  },
  arrange: {
    setting: {
      before: goOpen(['strings'], '\tline := " port = 80 "\n'),
      lines: ['\tk, v, {{_|ok}} := strings.Cut(line, "=")', '\tk = strings.TrimSpace(k)', '\tv = {{strings.TrimSpace(v)|strings.TrimSpace(k)}}', '\tfmt.Printf("%{{q|s}} %q\\n", k, v)'],
      after: '}',
      out: '"port" "80"\n',
      free: [[1, 2]],
    },
    clock: {
      before: goOpen([], '\tt := 3725\n'),
      lines: ['\th := t / 3600', '\tm := t / 60 % {{60|100}}', '\ts := t % {{60|3600}}', '\tfmt.Printf("%{{02d|2d}}:%02d:%02d\\n", h, m, s)'],
      after: '}',
      out: '01:02:05\n',
      free: [[0, 1, 2]],
    },
  },
  makes: {
    mask: { idiom: '`[]rune(s)` when you need places. `for _, c := range s` when you only walk through.', starter: goMain([], `	s := ""\n	fmt.Scan(&s)\n${GO_TODO}`) },
    settings: { idiom: 'Since Go 1.18, `strings.Cut` replaces a call of Index and two slices.', starter: LINES },
    bases: { idiom: '`fmt.Printf("%d %x\\n", n, n)` writes both bases, without FormatInt.', starter: WORDS },
    table: {
      idiom: 'For many columns there is `text/tabwriter`. It finds the widths by itself.',
      starter: goMain([], `	name, price := "", 0.0
	for {
		if _, err := fmt.Scan(&name, &price); err != nil {
			break
		}
		fmt.Printf("%v %v\\n", name, price)
	}
`),
    },
  },
}
export default pack
