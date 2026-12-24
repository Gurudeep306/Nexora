import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Text in Python. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-str-find': prog`
at = text.find(word)   # @start,miss
print(at)              # @found,none
`,
    'pl-str-slice': prog`
s = "report.pdf"       # @start
print(s[start:end])    # @ends,take
`,
    'pl-str-split': prog`
fields = text.split(",")   # @start,cut,last
print(len(fields))         # @after
`,
    'pl-str-build': prog`
s = ""
for c in word:         # @start
    s = s + c          # @add

parts = []             # @room
for c in word:
    parts.append(c)    # @push
print("".join(parts))  # @after
`,
    'pl-str-parse': prog`
n = 0                          # @start
for c in text:
    if not "0" <= c <= "9":    # @bad
        sys.exit("not a number")
    n = n * 10 + int(c)        # @digit
print(n)                       # @after
`,
  },
  syntax: {
    search: [
      ['at', 'a position, or -1'],
      ' = ',
      ['s.find("at")', 'where it starts for the first time'],
      '\nif ',
      ['at != -1', '-1 means: it is not there'],
      ':\n    print(at)\n\nif ',
      ['"dog" in s', 'only yes or no: True or False'],
      ':\n    print("a dog!")',
    ],
    slice: [
      's = "2026-12-11"\nprint(s[',
      ['5', 'start here'],
      ':',
      ['7', 'stop before this one'],
      '])\nprint(s[',
      ['8:', 'no end: up to the last one'],
      '])\nprint(s[',
      ['-2:', 'a minus counts from the end: the last two'],
      '])',
    ],
    split: [
      ['fields', 'a list of pieces'],
      ' = "ravi,19,Pune"',
      ['.split(",")', 'cut at every comma'],
      '\nwords = "to  be or"',
      ['.split()', 'nothing inside: cut at each run of spaces'],
      '\nprint(',
      ['" - "', 'the text that goes between'],
      ['.join(fields)', 'all the pieces as one text'],
      ')',
    ],
    build: [
      ['parts = []', 'a list has room to grow'],
      '\nfor i in range(1, 4):\n    ',
      ['parts.append(str(i))', 'add a piece at the end'],
      '\ns = ',
      ['"".join(parts)', 'one text, made once'],
    ],
    parse: [
      's = "  42 "',
      ['.strip()', 'spaces off both ends'],
      '\n',
      ['try:', 'this may go wrong'],
      '\n    n = ',
      ['int(s)', 'the whole text must be a number'],
      '\n    print(n + 1)\n',
      ['except ValueError:', 'it was not a number'],
      '\n    print("not a number")',
    ],
  },
  bridge: {
    search: {
      code: 'at = s.find("at")\nif at != -1:\n    print(at)',
      rows: {
        first: { code: 's.find("at")', look: 'find' },
        missing: { code: '-1', look: '-1', note: '`s.index("at")` stops with a ValueError instead.' },
        whether: { code: '"at" in s', look: 'in' },
        begins: { code: 's.startswith("the")', look: 'startswith' },
        last: { code: 's.rfind("at")', look: 'rfind' },
      },
    },
    slice: {
      code: 'print(s[5:7])\nprint(s[8:])',
      rows: {
        middle: { code: 's[5:7]', look: '[5:7]', means: 'chars' },
        tail: { code: 's[8:]', look: '[8:]', means: 'chars' },
        three: { code: 's[-3:]', look: '[-3:]' },
        copy: { code: 's[5:7]', look: '[5:7]', means: 'copy', note: 'Yes, a new text.' },
      },
    },
    split: {
      code: 'fields = s.split(",")\nprint(len(fields))\nprint(", ".join(fields))',
      rows: {
        comma: { code: 's.split(",")', look: 'split' },
        end: { code: '"a,b,".split(",")', look: 'split', means: 'kept', note: '3 fields; the last is empty.' },
        words: { code: 's.split()', look: 'split()' },
        join: { code: '", ".join(fields)', look: '"".join()', note: 'The text between comes first.' },
      },
    },
    build: {
      code: 'parts = []\nfor c in word:\n    parts.append(c)\nprint("".join(parts))',
      rows: {
        change: { none: true, instead: 'A text never changes. Make a new one: `"J" + s[1:]`.' },
        add: { code: 'parts.append(piece)', look: 'append' },
        finish: { code: '"".join(parts)', look: 'join' },
        reverse: { code: 's[::-1]', look: '[::-1]', only: true },
      },
    },
    parse: {
      code: 's = s.strip()\nn = int(s)\nprint(n + 1)',
      rows: {
        trim: { code: 's.strip()', look: 'strip' },
        lower: { code: 's.lower()', look: 'lower' },
        replace: { code: 's.replace(" ", "-")', look: 'replace', means: 'all' },
        number: { code: 'int(s)', look: 'int' },
        bad: { code: 'int("12x")', look: 'int', means: 'exception', note: 'ValueError.' },
      },
    },
  },
  labs: {
    where: {
      code: prog`
s = "the cat sat"
print("first", s.find("at"))
print("last", s.rfind("at"))
print("dog", "yes" if "dog" in s else "no")
`,
      out: 'first 5\nlast 9\ndog no\n',
    },
    date: {
      code: prog`
date = "2026-12-11"
print("year", date[0:4])
print("month", date[5:7])
print("day", date[8:])
`,
      out: 'year 2026\nmonth 12\nday 11\n',
    },
    fields: {
      code: prog`
line = "ravi,19,,Pune"
fields = line.split(",")
print(len(fields), "fields")
for f in fields:
    print(f"[{f}]")
`,
      out: '4 fields\n[ravi]\n[19]\n[]\n[Pune]\n',
    },
    cost: {
      code: prog`
s = ""
again = 0
for i in range(1000):
    again += len(s)       # the old letters, copied
    s = s + "x"
print("letters", len(s))
print("copied again", again)
`,
      out: 'letters 1000\ncopied again 499500\n',
    },
    clean: {
      code: prog`
s = "  Asha Rao "
s = s.strip()
s = s.lower()
s = s.replace(" ", "-")
print(s)
`,
      out: 'asha-rao\n',
    },
  },
  breaks: {
    'at-zero': {
      code: prog`
s = "the cat sat"
if s.find("the"):
    print("found")
else:
    print("not found")
`,
      line: 2,
      kind: 'wrong',
      shows: 'not found\n',
      why: '`find` gives 0, and 0 counts as false. If it were missing you would get -1, and that counts as true!',
      fix: prog`
s = "the cat sat"
if "the" in s:
    print("found")
else:
    print("not found")
`,
      out: 'found\n',
    },
    month: {
      code: prog`
date = "2026-12-11"
print(date[5:6])
`,
      line: 2,
      kind: 'wrong',
      shows: '1\n',
      why: 'The month is at 5 **and** 6. The end is left out, so it must be 7.',
      fix: prog`
date = "2026-12-11"
print(date[5:7])
`,
      out: '12\n',
    },
    'two-spaces': {
      code: prog`
words = "red  blue".split(" ")
print(len(words))
`,
      line: 1,
      kind: 'wrong',
      shows: '3\n',
      why: '`split(" ")` cuts at every single space. Between the two spaces lies an empty word.',
      fix: prog`
words = "red  blue".split()
print(len(words))
`,
      out: '2\n',
    },
    capital: {
      code: prog`
name = "jo"
name[0] = "J"
print(name)
`,
      line: 2,
      kind: 'runtime',
      shows: `Traceback (most recent call last):\n  File "main.py", line 2, in <module>\n    name[0] = "J"\n    ~~~~^^^\nTypeError: 'str' object does not support item assignment\n`,
      match: "'str' object does not support item assignment",
      why: 'You can read a letter by its position, but you can’t replace it. A text never changes, so make a new one.',
      fix: prog`
name = "jo"
name = "J" + name[1:]
print(name)
`,
      out: 'Jo\n',
    },
    'text-sum': {
      code: prog`
a, b = "5 3".split()
print(a + b)
`,
      line: 2,
      kind: 'wrong',
      shows: '53\n',
      why: 'Both pieces are texts, so `+` joins them. `input()` gives you text as well.',
      fix: prog`
a, b = "5 3".split()
print(int(a) + int(b))
`,
      out: '8\n',
    },
  },
  arrange: {
    'count-all': {
      before: 's = "aaaa"\ncount = 0\nat = s.find("aa")',
      lines: ['while at {{!=|==}} -1:', '    count += 1', '    at = s.find("aa", at + {{2|1}})'],
      after: 'print(count)',
      free: [[1, 2]],
      out: '2\n',
    },
    'last-dot': {
      before: 's = "report.final.pdf"',
      lines: ['dot = s.{{rfind|find}}(".")', 'name = s[{{:dot|dot:}}]', 'ending = s[{{dot + 1:|dot:}}]'],
      after: 'print(name)\nprint(ending)',
      free: [[1, 2]],
      out: 'report.final\npdf\n',
    },
    join: {
      before: 'words = ["red", "green", "blue"]',
      lines: ['out = ""', 'for i in range(len(words)):', '    if i {{> 0|>= 0}}:', '        out += ", "', '    out += words[i]', 'print(out)'],
      out: 'red, green, blue\n',
    },
    backwards: {
      before: 's = "stressed"',
      lines: ['parts = []', 'for i in range({{len(s) - 1|len(s) - 2}}, {{-1|0}}, -1):', '    parts.append(s[i])', 'print("".join(parts))'],
      out: 'desserts\n',
    },
    digits: {
      before: 's = "407"',
      lines: ['n = 0', 'for c in s:', '    d = ord(c) - {{ord("0")|0}}', '    n = n {{* 10|* 1}} + d', 'print(n + 1)'],
      out: '408\n',
    },
  },
  makes: {
    'every-start': { idiom: '`[i for i in range(len(text)) if text.startswith(w, i)]` finds them all, overlaps too.', starter: 'text = input()\nw = input()\n\n# your code here\n' },
    'after-at': { idiom: '`name, sep, rest = s.partition("@")`: when there is no @, sep is empty.', starter: 's = input()\n\n# your code here\n' },
    'sum-fields': { idiom: '`sum(int(f or 0) for f in s.split(","))`: an empty text counts as false.', starter: 's = input()\n\n# your code here\n' },
    squeeze: { idiom: '`"".join(letter for letter, _ in itertools.groupby(s))` does it in one line.', starter: 's = input()\n\n# your code here\n' },
    double: { idiom: 'Try it and catch the `ValueError`. Python programmers do that instead of checking first.', starter: 's = input()\n\n# your code here\n' },
  },
  questions: {
    'st-sea-none': { code: 's.find("dog")' },
    'st-spl-end': { code: 'len("a,b,".split(","))' },
    'st-bld-place': { code: 's = "jo"\ns[0] = "J"', explain: 'A TypeError: a text never changes in Python. Make a new one: `"J" + s[1:]`.' },
    'st-prs-abc': { code: 'int("abc")' },
  },
}
export default pack
