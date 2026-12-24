import { GO_TODO, goMain, goMistake, goOpen } from '../../gotrack'
import type { LangPack } from '../../pack'
import { BT, prog } from '../../prog'

const PLAYER = `type player struct {
	Name   string ${BT}json:"name"${BT}
	Points int    ${BT}json:"points"${BT}
}`
const ORDER = `type order struct {
	Item  string
	Price int
	Count int
}`

/* io, time and JSON. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-go-da-reader': prog`
r := strings.NewReader( // @start
	"{=s}")            // @start
buf := make([]byte, 3) // @start
for {
	n, err := r.Read(buf) // @read,end
	if err == io.EOF {  // @end
		break             // @end
	}
	use(buf[:n])        // @read
}
`,
    'pl-go-da-writer': prog`
w := bufio.NewWriterSize( // @start
	os.Stdout, 8)       // @start
for _, s := range strings.
	Fields("{=w}") {
	fmt.Fprint(w, s, " ") // @write
}
w.Flush() // @flush
`,
    'pl-go-da-layout': prog`
// t: 2026-03-07 09:05:08  @start
s := t.Format(          // @piece
	"{=l}")            // @piece
fmt.Println(s)          // @after
`,
    'pl-go-da-marshal': prog`
type user struct { // @start
	Name string    // @name
	${BT}json:"name"${BT} // @name
	Age int        // @age
	${BT}json:"age,omitempty"${BT} // @age
	pin int        // @pin
}
u := user{"{=n}", {=a}, 1234} // @start
data, _ := json.Marshal(u)
fmt.Println(string(data)) // @after
`,
    'pl-go-da-unmarshal': prog`
type player struct {
	Points, Level int // @start
	Name string       // @start
}
p := player{Level: 1} // @start
err := json.Unmarshal( // @decode
	data, &p)         // @decode
fmt.Println(p.Points, // @after
	p.Level, err == nil) // @after
`,
  },
  syntax: {
    scanner: [
      'in := bufio.NewScanner(',
      ['os.Stdin', 'or a file, or any other reader'],
      ')\nfor ',
      ['in.Scan()', 'reads one line; false at the end'],
      ' {\n\tline := ',
      ['in.Text()', 'this line, without its line break'],
      '\n}\nif ',
      ['in.Err()', 'nil if the end was reached without trouble'],
      ' != nil { … }\n\ndata, err := ',
      ['io.ReadAll(r)', 'everything at once, as bytes'],
    ],
    fprint: [
      'w := ',
      ['bufio.NewWriter(os.Stdout)', 'collects 4096 bytes before it writes'],
      '\n',
      ['fmt.Fprintln(w, "hi")', 'like Println, but to w'],
      '\n',
      ['w.Flush()', 'writes what still waits'],
      '\n\nfmt.Fprintln(',
      ['os.Stderr', 'the second way out, for messages'],
      ', "oh no")\n\nvar b strings.Builder\nfmt.Fprint(',
      ['&b', 'print into a text in memory'],
      ', 7)',
    ],
    time: [
      't, err := time.Parse(',
      ['"2006-01-02"', 'the pattern: how the example date would look'],
      ', "2026-03-07")\ns := ',
      ['t.Format("02 Jan")', 'here: 07 Mar'],
      '\nlater := ',
      ['t.Add(2 * time.Hour)', 'a moment plus a duration'],
      '\nd := ',
      ['later.Sub(t)', 'the duration between two moments'],
      '\nh := ',
      ['d.Hours()', 'a duration as a float64'],
    ],
    tags: [
      'type user struct {\n\t',
      ['Name', 'a capital letter: it goes out'],
      ' string ',
      [`${BT}json:"name"${BT}`, 'the tag: its name in the JSON'],
      '\n\tAge  int    ',
      [`${BT}json:"age,omitempty"${BT}`, 'left out if it is 0'],
      '\n\t',
      ['pin', 'a small letter: it stays inside'],
      '  int\n}\n',
      ['data, err', 'data is a []byte'],
      ' := json.Marshal(u)\nfmt.Println(',
      ['string(data)', 'bytes to text'],
      ')',
    ],
    unmarshal: [
      ['p := player{Level: 1}', 'default values first, if you want any'],
      '\nerr := json.Unmarshal(',
      ['data', 'the JSON, as bytes'],
      ', ',
      ['&p', 'the address, so that p can be filled'],
      ')\nif err != nil {\n\t',
      ['return err', 'no JSON, or a value of the wrong type'],
      '\n}',
    ],
  },
  bridge: {},
  labs: {
    'empty-line': {
      code: goMain(['bufio', 'strings'], `	in := bufio.NewScanner(strings.NewReader("a\\n\\nb"))
	for in.Scan() {
		fmt.Printf("%q\\n", in.Text())
	}
`),
      out: '"a"\n""\n"b"\n',
    },
    builder: {
      code: goMain(['strings'], `	var b strings.Builder
	for i := 1; i <= 3; i++ {
		fmt.Fprintf(&b, "%d;", i)
	}
	fmt.Println("in the builder:", b.String())
`),
      out: 'in the builder: 1;2;3;\n',
    },
    ninety: {
      code: goMain(['time'], `	d := 90 * time.Minute
	fmt.Println(d)
	fmt.Println(d.Hours())
	fmt.Println(int64(d))
`),
      out: '1h30m0s\n1.5\n5400000000000\n',
    },
    'map-order': {
      code: goMain(['encoding/json'], `	price := map[string]int{"tea": 4, "egg": 7, "milk": 3}
	data, _ := json.Marshal(price)
	fmt.Println(string(data))
`),
      out: '{"egg":7,"milk":3,"tea":4}\n',
    },
    keeps: {
      code: goMain(['encoding/json'], `	p := player{Points: 5}
	data := []byte(${BT}{"name":"asha"}${BT})
	err := json.Unmarshal(data, &p)
	fmt.Println(p.Name, p.Points, err)
`, PLAYER),
      out: 'asha 5 <nil>\n',
    },
  },
  breaks: {
    'whole-buffer': goMistake({
      code: goMain(['io', 'strings'], `	r := strings.NewReader("good tea")
	buf := make([]byte, 3)
	for {
		_, err := r.Read(buf)
		if err == io.EOF {
			break
		}
		fmt.Print(string(buf))
	}
	fmt.Println()
`),
      at: 'string(buf)',
      kind: 'wrong',
      shows: 'good teat\n',
      why: 'The last Read brought only 2 bytes. The third one, t, was left from the piece before.',
      fix: [['_, err := r.Read', 'n, err := r.Read'], ['string(buf)', 'string(buf[:n])']],
      out: 'good tea\n',
    }),
    quiet: goMistake({
      code: goMain(['bufio', 'os'], `	w := bufio.NewWriter(os.Stdout)
	w.Flush()
	for i := 1; i <= 3; i++ {
		fmt.Fprintln(w, i)
	}
`),
      at: 'w.Flush()',
      kind: 'wrong',
      shows: '',
      why: 'Flush came too early: nothing was in the buffer yet. The three lines were written later, and nobody passed them on.',
      fix: [['	w.Flush()\n', ''], ['		fmt.Fprintln(w, i)\n	}\n', '		fmt.Fprintln(w, i)\n	}\n	w.Flush()\n']],
      out: '1\n2\n3\n',
    }),
    two: goMistake({
      code: goMain(['time'], `	n := 2
	wait := time.Duration(n)
	fmt.Println(wait)
`),
      at: 'time.Duration(n)',
      kind: 'wrong',
      shows: '2ns\n',
      why: 'A Duration counts nanoseconds. So 2 alone is two billionths of a second.',
      fix: [['time.Duration(n)', 'time.Duration(n) * time.Second']],
      out: '2s\n',
    }),
    'nothing-out': goMistake({
      code: goMain(['encoding/json'], `	c := city{"Pune"}
	data, err := json.Marshal(c)
	fmt.Println(string(data), err)
`, `type city struct {
	name string ${BT}json:"name"${BT}
}`),
      at: 'name string',
      kind: 'wrong',
      shows: '{} <nil>\n',
      why: 'name begins with a small letter, so json cannot see it. The tag does not help, and there is no error.',
      fix: [['	name string', '	Name string']],
      out: '{"name":"Pune"} <nil>\n',
    }),
    copy: goMistake({
      code: goMain(['encoding/json'], `	var p player
	data := []byte(${BT}{"name":"asha","points":3}${BT})
	if err := json.Unmarshal(data, p); err != nil {
		fmt.Println(err)
		return
	}
	fmt.Println(p.Name)
`, PLAYER),
      at: 'json.Unmarshal',
      kind: 'wrong',
      shows: 'json: Unmarshal(non-pointer main.player)\n',
      why: 'Unmarshal got a copy of p. Filling a copy would be useless, so it refuses and says so in err.',
      fix: [['(data, p)', '(data, &p)']],
      out: 'asha\n',
    }),
  },
  arrange: {
    report: {
      before: goOpen(['strings'], '\titems, prices := []string{"tea", "egg"}, []int{4, 7}\n'),
      lines: ['\tvar b strings.{{Builder|Reader}}', '\tfor i, name := range items {', '\t\tfmt.{{Fprintf|Printf}}(&b, "%s:%d ", name, prices[i])', '\t}', '\tfmt.Println(b.String(), b.{{Len|Cap}}())'],
      after: '}',
      out: 'tea:4 egg:7  12\n',
    },
    lesson: {
      before: goOpen(['time']),
      lines: ['\tbegin, _ := time.Parse("{{15:04|hh:mm}}", "09:30")', '\tlong := 3 * 45 * time.{{Minute|Hour}}', '\tend := begin.{{Add|Sub}}(long)', '\tfmt.Println(end.Format("15:04"))'],
      after: '}',
      out: '11:45\n',
      free: [[0, 1]],
    },
    double: {
      before: goOpen(['encoding/json'], `\tdata := []byte(${BT}{"name":"asha","points":3}${BT})\n`, PLAYER),
      lines: ['\tvar p player', '\tjson.Unmarshal(data, {{&p|p}})', '\tp.Points *= 2', '\tout, _ := json.{{Marshal|Unmarshal}}(p)', '\tfmt.Println({{string(out)|out}})'],
      after: '}',
      out: '{"name":"asha","points":6}\n',
    },
  },
  makes: {
    'find-lines': {
      idiom: 'Scanner, loop, Text: this is the usual shape of a small command-line tool in Go.',
      starter: goMain(['bufio', 'os'], `	in := bufio.NewScanner(os.Stdin)
	for in.Scan() {
		// your code here
		fmt.Println(in.Text())
	}
`),
    },
    rows: {
      idiom: 'Make the writer once and Flush once, at the end. A Flush in the loop takes the speed away.',
      starter: goMain(['bufio', 'os'], `	n := 0
	fmt.Scan(&n)
	w := bufio.NewWriter(os.Stdout)
	// your code here
	fmt.Fprintln(w, n)
	w.Flush()
`),
    },
    days: { idiom: 'Since Go 1.20 there is a name for this pattern: `time.DateOnly`.', starter: goMain([], `	from, to := "", ""\n	fmt.Scan(&from, &to)\n${GO_TODO}`) },
    scores: {
      idiom: 'Go code keeps the capital names inside, and tags for the names outside.',
      starter: goMain([], `	var players []player
	for {
		var p player
		if _, err := fmt.Scan(&p.Name, &p.Points); err != nil {
			break
		}
		players = append(players, p)
	}
	fmt.Println(players)
`, `type player struct {
	Name   string
	Points int
}`),
    },
    orders: {
      idiom: 'Defaults first, then Unmarshal: a short way to read settings, too.',
      starter: goMain(['bufio', 'os'], `	in := bufio.NewScanner(os.Stdin)
	for in.Scan() {
		// in.Bytes() is one line of JSON
		fmt.Println(in.Text())
	}
`, ORDER),
    },
  },
}
export default pack
