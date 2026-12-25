import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Text in Go: strings and the strings package. Outputs and messages are recorded from real runs. */

/** A whole program around the lines of main, with the packages it uses. */
export const main = (body: string, ...use: string[]) => {
  const all = ['fmt', ...use].sort().map((u) => `"${u}"`)
  return `package main\n\nimport ${all.length > 1 ? `(\n\t${all.join('\n\t')}\n)` : all[0]}\n\nfunc main() {\n${body}}\n`
}

/** Reads one line. */
export const read = '\tin := bufio.NewScanner(os.Stdin)\n\tin.Scan()\n\ts := in.Text()\n'
export const readTwo = '\tin := bufio.NewScanner(os.Stdin)\n\tin.Scan()\n\ttext := in.Text()\n\tin.Scan()\n\tw := in.Text()\n'

const pack: LangPack = {
  lang: 'go',
  animations: {
    'pl-str-find': prog`
at := strings.Index(text, word)  // @start,miss
fmt.Println(at)                  // @found,none
`,
    'pl-str-slice': prog`
s := "report.pdf"          // @start
fmt.Println(s[start:end])  // @ends,take
`,
    'pl-str-split': prog`
fields := strings.Split(text, ",")  // @start,cut,last
fmt.Println(len(fields))            // @after
`,
    'pl-str-build': prog`
s := ""
for _, c := range word {   // @start
	s = s + string(c)      // @add
}
var b strings.Builder      // @room
for _, c := range word {
	b.WriteRune(c)         // @push
}
fmt.Println(b.String())    // @after
`,
    'pl-str-parse': prog`
n := 0                           // @start
for _, c := range text {
	if c < '0' || c > '9' {      // @bad
		log.Fatal("not a number")
	}
	n = n*10 + int(c-'0')        // @digit
}
fmt.Println(n)                   // @after
`,
  },
  syntax: {
    search: [
      ['at', 'a position, or -1'],
      ' := ',
      ['strings.Index(s, "at")', 'where it starts for the first time'],
      '\nif ',
      ['at != -1', '-1 means: it is not there'],
      ' {\n\tfmt.Println(at)\n}\nif ',
      ['strings.Contains(s, "dog")', 'only yes or no: true or false'],
      ' {\n\tfmt.Println("a dog!")\n}',
    ],
    slice: [
      's := "2026-12-11"\nfmt.Println(s[',
      ['5', 'start here'],
      ':',
      ['7', 'stop before this one'],
      '])\nfmt.Println(s[',
      ['8:', 'no end: up to the last one'],
      '])\nfmt.Println(s[',
      ['len(s)-2:', 'the last two: Go has no negative positions'],
      '])',
    ],
    split: [
      ['fields', 'a slice of pieces'],
      ' := ',
      ['strings.Split(line, ",")', 'cut at every comma'],
      '\nwords := ',
      ['strings.Fields("to  be or")', 'cut at each run of spaces'],
      '\nfmt.Println(',
      ['strings.Join(fields, " - ")', 'all pieces as one text, with this between'],
      ')\nfmt.Println(len(words))',
    ],
    build: [
      ['var b strings.Builder', 'a text with room to grow'],
      '\nfor i := 1; i < 4; i++ {\n\t',
      ['b.WriteString(', 'add a piece at the end'],
      ['strconv.Itoa(i)', 'the number as text'],
      ')\n}\ns := ',
      ['b.String()', 'one text, without another copy'],
    ],
    parse: [
      's := ',
      ['strings.TrimSpace("  42 ")', 'spaces off both ends'],
      '\nn, ',
      ['err', 'what went wrong, or nil'],
      ' := ',
      ['strconv.Atoi(s)', 'the whole text must be a number'],
      '\nif ',
      ['err != nil', 'it was not a number'],
      ' {\n\tfmt.Println("not a number")\n} else {\n\tfmt.Println(n + 1)\n}',
    ],
  },
  bridge: {
    search: {
      code: 'at := strings.Index(s, "at")\nif at != -1 {\n\tfmt.Println(at)\n}',
      rows: {
        first: { code: 'strings.Index(s, "at")', look: 'Index' },
        missing: { code: '-1', look: '-1' },
        whether: { code: 'strings.Contains(s, "at")', look: 'Contains(,)' },
        begins: { code: 'strings.HasPrefix(s, "the")', look: 'HasPrefix' },
        last: { code: 'strings.LastIndex(s, "at")', look: 'LastIndex' },
      },
    },
    slice: {
      code: 'fmt.Println(s[5:7])\nfmt.Println(s[8:])',
      rows: {
        middle: { code: 's[5:7]', look: '[5:7]', means: 'bytes', note: 'Positions count bytes, not letters.' },
        tail: { code: 's[8:]', look: '[8:]', means: 'bytes' },
        three: { code: 's[len(s)-3:]', look: '[len-3:]' },
        copy: { code: 's[5:7]', look: '[5:7]', means: 'shared', note: 'No: it looks at the same letters. They never change, so that is safe.' },
      },
    },
    split: {
      code: 'fields := strings.Split(s, ",")\nfmt.Println(len(fields))\nfmt.Println(strings.Join(fields, ", "))',
      rows: {
        comma: { code: 'strings.Split(s, ",")', look: 'Split(,)' },
        end: { code: 'strings.Split("a,b,", ",")', look: 'Split(,)', means: 'kept', note: '3 fields; the last is empty.' },
        words: { code: 'strings.Fields(s)', look: 'Fields' },
        join: { code: 'strings.Join(fields, ", ")', look: 'Join(,)' },
      },
    },
    build: {
      code: 'var b strings.Builder\nfor _, c := range word {\n\tb.WriteRune(c)\n}\nfmt.Println(b.String())',
      rows: {
        change: { none: true, instead: 'A string never changes. Make a new one: `"J" + s[1:]`.' },
        add: { code: 'b.WriteString(piece)', look: 'WriteString' },
        finish: { code: 'b.String()', look: 'String()' },
        reverse: { none: true, instead: 'Make a `[]rune` and call `slices.Reverse` on it.' },
      },
    },
    parse: {
      code: 's = strings.TrimSpace(s)\nn, err := strconv.Atoi(s)\nif err == nil {\n\tfmt.Println(n + 1)\n}',
      rows: {
        trim: { code: 'strings.TrimSpace(s)', look: 'TrimSpace' },
        lower: { code: 'strings.ToLower(s)', look: 'ToLower' },
        replace: { code: 'strings.ReplaceAll(s, " ", "-")', look: 'ReplaceAll' },
        number: { code: 'strconv.Atoi(s)', look: 'Atoi' },
        bad: { code: 'strconv.Atoi("12x")', look: 'Atoi', means: 'error', note: '0 and an error. Look at `err` before you use the 0.' },
      },
    },
  },
  labs: {
    where: {
      code: main(prog`
	s := "the cat sat"
	fmt.Println("first", strings.Index(s, "at"))
	fmt.Println("last", strings.LastIndex(s, "at"))
	if strings.Contains(s, "dog") {
		fmt.Println("dog yes")
	} else {
		fmt.Println("dog no")
	}
`, 'strings'),
      out: 'first 5\nlast 9\ndog no\n',
    },
    date: {
      code: main(prog`
	date := "2026-12-11"
	fmt.Println("year", date[0:4])
	fmt.Println("month", date[5:7])
	fmt.Println("day", date[8:])
`),
      out: 'year 2026\nmonth 12\nday 11\n',
    },
    fields: {
      code: main(prog`
	line := "ravi,19,,Pune"
	fields := strings.Split(line, ",")
	fmt.Println(len(fields), "fields")
	for _, f := range fields {
		fmt.Println("[" + f + "]")
	}
`, 'strings'),
      out: '4 fields\n[ravi]\n[19]\n[]\n[Pune]\n',
    },
    cost: {
      code: main(prog`
	s := ""
	again := 0
	for i := 0; i < 1000; i++ {
		again += len(s) // the old letters, copied
		s = s + "x"
	}
	fmt.Println("letters", len(s))
	fmt.Println("copied again", again)
`),
      out: 'letters 1000\ncopied again 499500\n',
    },
    clean: {
      code: main(prog`
	s := "  Asha Rao "
	s = strings.TrimSpace(s)
	s = strings.ToLower(s)
	s = strings.ReplaceAll(s, " ", "-")
	fmt.Println(s)
`, 'strings'),
      out: 'asha-rao\n',
    },
  },
  breaks: {
    'at-zero': {
      code: main(prog`
	s := "the cat sat"
	if strings.Index(s, "the") > 0 {
		fmt.Println("found")
	} else {
		fmt.Println("not found")
	}
`, 'strings'),
      line: 10,
      kind: 'wrong',
      shows: 'not found\n',
      why: '`Index` gives 0, the very first position, and 0 is not more than 0. Missing is -1.',
      fix: main(prog`
	s := "the cat sat"
	if strings.Contains(s, "the") {
		fmt.Println("found")
	} else {
		fmt.Println("not found")
	}
`, 'strings'),
      out: 'found\n',
    },
    month: {
      code: main(prog`
	date := "2026-12-11"
	fmt.Println(date[5:6])
`),
      line: 7,
      kind: 'wrong',
      shows: '1\n',
      why: 'The month is at 5 **and** 6. The end is left out, so it must be 7.',
      fix: main(prog`
	date := "2026-12-11"
	fmt.Println(date[5:7])
`),
      out: '12\n',
    },
    'two-spaces': {
      code: main(prog`
	words := strings.Split("red  blue", " ")
	fmt.Println(len(words))
`, 'strings'),
      line: 9,
      kind: 'wrong',
      shows: '3\n',
      why: '`Split` cuts at every single space. Between the two spaces lies an empty word.',
      fix: main(prog`
	words := strings.Fields("red  blue")
	fmt.Println(len(words))
`, 'strings'),
      out: '2\n',
    },
    capital: {
      code: main(prog`
	name := "jo"
	name[0] = 'J'
	fmt.Println(name)
`),
      line: 7,
      kind: 'compile',
      shows: './main.go:7:2: cannot assign to name[0] (neither addressable nor a map index expression)\n',
      match: 'cannot assign to name[0]',
      why: 'You can read a byte by its position, but you can’t replace it. A string never changes, so make a new one.',
      fix: main(prog`
	name := "jo"
	name = "J" + name[1:]
	fmt.Println(name)
`),
      out: 'Jo\n',
    },
    'text-sum': {
      code: main(prog`
	w := strings.Fields("5 3")
	fmt.Println(w[0] + w[1])
`, 'strings'),
      line: 10,
      kind: 'wrong',
      shows: '53\n',
      why: 'Both pieces are strings, so `+` joins them.',
      fix: main(prog`
	w := strings.Fields("5 3")
	a, err1 := strconv.Atoi(w[0])
	b, err2 := strconv.Atoi(w[1])
	if err1 == nil && err2 == nil {
		fmt.Println(a + b)
	}
`, 'strconv', 'strings'),
      out: '8\n',
    },
  },
  arrange: {
    'count-all': {
      before: 'package main\n\nimport (\n\t"fmt"\n\t"strings"\n)\n\nfunc main() {\n\ts := "aaaa"\n\tcount := 0\n\tat := strings.Index(s, "aa")',
      lines: ['\tfor at {{!=|==}} -1 {', '\t\tcount++', '\t\ts = s[at+{{2|1}}:]', '\t\tat = strings.Index(s, "aa")'],
      after: '\t}\n\tfmt.Println(count)\n}',
      free: [[1, 2]],
      out: '2\n',
    },
    'last-dot': {
      before: 'package main\n\nimport (\n\t"fmt"\n\t"strings"\n)\n\nfunc main() {\n\ts := "report.final.pdf"',
      lines: ['\tdot := strings.{{LastIndex|Index}}(s, ".")', '\tname := s[{{:dot|dot:}}]', '\tending := s[{{dot+1:|dot:}}]'],
      after: '\tfmt.Println(name)\n\tfmt.Println(ending)\n}',
      free: [[1, 2]],
      out: 'report.final\npdf\n',
    },
    join: {
      before: 'package main\n\nimport (\n\t"fmt"\n\t"strings"\n)\n\nfunc main() {\n\twords := []string{"red", "green", "blue"}',
      lines: ['\tvar out strings.Builder', '\tfor i, w := range words {', '\t\tif i {{> 0|>= 0}} {', '\t\t\tout.WriteString(", ")', '\t\t}', '\t\tout.WriteString(w)'],
      after: '\t}\n\tfmt.Println(out.String())\n}',
      out: 'red, green, blue\n',
    },
    backwards: {
      before: 'package main\n\nimport (\n\t"fmt"\n\t"strings"\n)\n\nfunc main() {\n\ts := "stressed"',
      lines: ['\tvar out strings.Builder', '\tfor i := {{len(s) - 1|len(s) - 2}}; i {{>= 0|> 0}}; i-- {', '\t\tout.WriteByte(s[i])', '\t}', '\tfmt.Println(out.String())'],
      after: '}',
      out: 'desserts\n',
    },
    digits: {
      before: 'package main\n\nimport "fmt"\n\nfunc main() {\n\ts := "407"',
      lines: ['\tn := 0', '\tfor _, c := range s {', "\t\td := int(c - {{'0'|0}})", '\t\tn = n{{*10|*1}} + d', '\t}', '\tfmt.Println(n + 1)'],
      after: '}',
      out: '408\n',
    },
  },
  makes: {
    'every-start': { idiom: '`strings.HasPrefix(text[i:], w)` says the same and checks the length for you.', starter: main(`${readTwo}\n\t// your code here\n\tfmt.Println(strings.Index(text, w))\n`, 'bufio', 'os', 'strings') },
    'after-at': { idiom: '`_, rest, ok := strings.Cut(s, "@")` cuts and says whether it was there.', starter: main(`${read}\n\t// your code here\n\tfmt.Println(strings.Index(s, "@"))\n`, 'bufio', 'os', 'strings') },
    'sum-fields': { idiom: 'Skipping on `err != nil` also skips real mistakes like “x”. Usually you report them.', starter: main(`${read}\n\ttotal := 0\n\tfor _, field := range strings.Split(s, ",") {\n\t\t// your code here: strconv.Atoi(field) reads the number\n\t\tn, _ := strconv.Atoi(field)\n\t\ttotal = n\n\t}\n\tfmt.Println(total)\n`, 'bufio', 'os', 'strconv', 'strings') },
    squeeze: { idiom: 'Collect in a `strings.Builder`. For letters beyond a to z, walk with `range`.', starter: main(`${read}\n\tvar out strings.Builder\n\t// your code here: s[i] is one letter, out.WriteByte(s[i]) adds it\n\tout.WriteByte(s[0])\n\tfmt.Println(out.String())\n`, 'bufio', 'os', 'strings') },
    double: { idiom: 'A number and an `err`, checked right away: that is Go everywhere.', starter: main(`${read}\n\tn, err := strconv.Atoi(s)\n\t// your code here\n\tfmt.Println(n, err)\n`, 'bufio', 'os', 'strconv') },
  },
  questions: {
    'st-sea-none': { code: 'strings.Index(s, "dog")', options: ['0', 'An error value', '-1'], answer: 2, miss: ['0 is a real position: the text would begin with dog.', 'Index hands back one number and nothing else.', ''], explain: '−1 is no position, so it can say “not there”. If you only want yes or no, write `strings.Contains(s, "dog")`.' },
    'st-spl-end': { code: 'len(strings.Split("a,b,", ","))' },
    'st-bld-place': { code: 's := "jo"\ns[0] = \'J\'', explain: 'It does not compile: a string never changes. Make a new one: `"J" + s[1:]`.' },
    'st-prs-abc': { code: 'n, err := strconv.Atoi("abc")', options: ['n is 0, and err says why', 'It stops with a panic', 'n is 0, and err is nil'], answer: 0, miss: ['', 'Go hands the problem to you and goes on.', 'err is nil only when all went well.'], explain: 'Look at err before you use n. The 0 alone tells you nothing.' },
  },
}
export default pack
