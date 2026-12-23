import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Your first program in Python. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-run-pipeline': prog`
edit main.py   # @write
python3 main.py   # @compile,emit,load,run,output
`,
    'pl-line-by-line': prog`
print("Train 12")   # @start,s1
print("Pune")   # @s2
print("Goa")   # @s3,end
`,
    'pl-print-cursor': prog`
print("Go", end="")   # @start,a
print("al")   # @b,nl
print("2-1")   # @c,end
`,
    'pl-skip-comments': prog`
print("Pune")   # @start,s1
# print("Agra") @s2
print("Goa")  # end @s3,note
`,
    'pl-three-gates': prog`
print("Hello)   # @quote
print(6 / n)   # @crash
print(6 + 7)   # @sum
`,
  },
  syntax: {
    command: [
      ['python3', 'the interpreter: it translates and runs'],
      ' ',
      ['main.py', 'the file you wrote'],
    ],
    program: [
      ['print', 'prints text, then moves to a new line'],
      ['(', 'what to print starts here'],
      ['"Hello, world!"', 'the text to print; the quotes mark its ends'],
      [')', 'and ends here'],
    ],
    value: [
      ['print', 'prints, then moves to a new line'],
      '(',
      ['"Total:"', 'printed exactly as written'],
      [',', 'next value; prints one space between'],
      ' ',
      ['92 + 85', 'no quotes: worked out, prints 177'],
      ')',
    ],
    comment: [
      ['print("Pune")', 'the statement: the computer runs this'],
      '  ',
      ['#', 'a comment starts: the computer skips the rest'],
      ' ',
      ['first stop', 'a note for people'],
    ],
    message: [
      '  File ',
      ['"main.py"', 'the file'],
      ', ',
      ['line 2', 'the line it stopped on'],
      ', in <module>\n',
      ['NameError', 'the kind of mistake'],
      ': ',
      ['name \'totl\' is not defined', 'what is wrong: no such name'],
    ],
  },
  bridge: {
    command: {
      code: 'python3 main.py',
      rows: {
        translate: { none: true, instead: 'Nothing to do first: python3 translates each time it runs.' },
        run: { code: 'python3 main.py', look: 'python3 main.py' },
      },
    },
    program: {
      code: 'print("Hello, world!")',
      rows: {
        start: { none: true, instead: 'Not needed: the file\'s first line is the start.' },
        tools: { none: true, instead: 'Nothing to bring in: print is always there.' },
        print: { code: 'print("Hello, world!")', look: 'print' },
      },
    },
    printing: {
      code: 'print("Hi", end="")\nprint("Total:", 92 + 85)',
      rows: {
        stay: { code: 'print("Hi", end="")', look: 'end=""' },
        next: { code: 'print("Hi")', look: 'automatic', note: 'print always adds one unless you say end="".' },
        value: { code: 'print("Total:", 177)', look: 'comma', note: 'The comma prints a space for you.' },
      },
    },
    layout: {
      code: 'print("Pune")  # first stop',
      rows: {
        comment: { code: '# first stop', look: '#', note: '// means something else here: division that drops the remainder.' },
        end: { code: 'end of the line', look: 'line end' },
        block: { code: '    four spaces', look: 'indent', note: 'The spaces are the block. One too many is an error.' },
      },
    },
    message: {
      code: '  File "main.py", line 2, in <module>\nNameError: name \'totl\' is not defined',
      rows: {
        where: { code: 'File "main.py", line 2', look: 'File, line' },
        what: { code: 'NameError', look: 'NameError' },
        when: { code: 'while it runs', look: 'run', note: 'The lines above it have already run.' },
      },
    },
  },
  labs: {
    hello: {
      code: prog`
print("Hello, world!")
`,
      out: 'Hello, world!\n',
    },
    swapped: {
      code: prog`
print("To: Mumbai")
print("From: Pune")
print("NexoraGuru Express")
`,
      out: 'To: Mumbai\nFrom: Pune\nNexoraGuru Express\n',
    },
    loading: {
      code: prog`
print("Loading", end="")
print("...", end="")
print("done")
`,
      out: 'Loading...done\n',
    },
    'switched-off': {
      code: prog`
print("Pune")
# print("Lonavala")
print("Mumbai")  # last stop
`,
      out: 'Pune\nMumbai\n',
    },
    change: {
      code: prog`
print("Change:", 100 - 30 + 20)
`,
      out: 'Change: 90\n',
    },
  },
  breaks: {
    typo: {
      code: prog`
print("start")
pirnt("end")
`,
      line: 2,
      kind: 'runtime',
      shows: 'start\nTraceback (most recent call last):\n  File "main.py", line 2, in <module>\n    pirnt("end")\n    ^^^^^\nNameError: name \'pirnt\' is not defined. Did you mean: \'print\'?',
      match: 'NameError',
      why: 'Names are looked up only when their line runs, so "start" is printed first. Spell it print.',
      fix: prog`
print("start")
print("end")
`,
      out: 'start\nend\n',
    },
    'open-quote': {
      code: prog`
print("From: Pune)
`,
      line: 1,
      kind: 'compile',
      shows: '  File "main.py", line 1\n    print("From: Pune)\n          ^\nSyntaxError: unterminated string literal (detected at line 1)',
      match: 'unterminated string literal',
      why: 'The text never ends, so the rest of the line is swallowed. Nothing runs. Close the text with a second quote.',
      fix: prog`
print("From: Pune")
`,
      out: 'From: Pune\n',
    },
    'inner-quotes': {
      code: prog`
print("She said "go"")
`,
      line: 1,
      kind: 'compile',
      shows: '  File "main.py", line 1\n    print("She said "go"")\n          ^^^^^^^^^^^^^\nSyntaxError: invalid syntax. Perhaps you forgot a comma?',
      match: 'SyntaxError',
      why: 'The second quote ends the text early. What follows makes no sense as code. Write \\" for a quote inside text.',
      fix: prog`
print("She said \"go\"")
`,
      out: 'She said "go"\n',
    },
    layout: {
      code: prog`
print("Pune")
  print("Mumbai")
`,
      line: 2,
      kind: 'compile',
      shows: '  File "main.py", line 2\n    print("Mumbai")\nIndentationError: unexpected indent',
      match: 'unexpected indent',
      why: 'Spaces at the start of a line mean "inside a block". There is no block here. Start both lines at the left edge.',
      fix: prog`
print("Pune")
print("Mumbai")
`,
      out: 'Pune\nMumbai\n',
    },
    'wrong-name': {
      code: prog`
total = 70 + 90
print(totl)
`,
      line: 2,
      kind: 'runtime',
      shows: 'Traceback (most recent call last):\n  File "main.py", line 2, in <module>\n    print(totl)\n          ^^^^\nNameError: name \'totl\' is not defined. Did you mean: \'total\'?',
      match: 'NameError',
      why: 'No name totl exists. The message gives the line it stopped on and the unknown name. The name is total.',
      fix: prog`
total = 70 + 90
print(total)
`,
      out: '160\n',
    },
  },
  arrange: {
    total: {
      lines: [
        'print("{{Total: |Total:\\n|Total:\\t}}", end="")',
        'print(92 + 85)',
        'print("\\"pass\\"")',
      ],
      out: 'Total: 177\n"pass"\n',
    },
    ticket: {
      lines: [
        'print("NexoraGuru Express")',
        '{{print|Print|echo}}("From: Pune")',
        'print("To: Mumbai")',
      ],
      out: 'NexoraGuru Express\nFrom: Pune\nTo: Mumbai\n',
    },
  },
  makes: {
    'two-lines': {
      starter: prog`
print("I can code")
# your code here
`,
      idiom: 'One `print` for each line of output. Nothing else is needed.',
    },
    board: {
      starter: prog`
# your code here
`,
      idiom: 'For several lines at once, a text between `"""` keeps them as you typed them.',
    },
    'marks-table': {
      starter: prog`
print("Name Marks")
# your code here
`,
      idiom: 'With quotes inside, use the other kind outside: `\'Result: "pass"\'` needs no backslash.',
    },
    quiet: {
      starter: prog`
print("Marks saved")
print("debug: step 2")
print("Goodbye")
`,
      idiom: 'Switch a line off while you test. Before you share the program, delete it.',
    },
    'fix-change': {
      starter: prog`
# This part reads paid, first and second.
paid, first, second = map(int, input().split())

print("Change:", paid - first + second)
`,
      idiom: '`paid - first - second` is right too. Choose the one that reads like your thought.',
    },
  },
  questions: {
    'pf-runs-when': { answer: 2, miss: ['Your language looks a name up only when its line runs.', 'It would, if the line ever ran.', '', 'A computer never guesses what you meant.'], explain: 'Names are looked up only when their line runs. This line never runs, so nobody notices.' },
    'pf-anat-main': { answer: 1, miss: ['There is no main in this language, unless you write one yourself.', '', 'Lines above the first print run before it.', 'The last line is the end, not the start.'], explain: 'There is no main here: the file runs from its first line to its last.' },
    'pf-print-end': { code: 'print("A", end="")\nprint("B")\nprint("C")' },
    'pf-layout-inside': { code: 'print("5 # 2")', options: ['5 # 2', '5', '2', 'Nothing: it is an error'], answer: 0, miss: ['', 'Nothing is cut off: the mark is inside the quotes.', 'Nothing is worked out: it is a text.', 'Any character may stand between quotes, this mark too.'], explain: 'Inside quotes, # is just text. It starts a comment only outside them.' },
    'pf-err-line': { code: '  File "main.py", line 17\nSyntaxError: invalid syntax' },
  },
}
export default pack
