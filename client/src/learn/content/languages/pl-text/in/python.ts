import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Characters and strings in Python. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-text-codes': prog`
word = "{=word}"   # @start,read
print(ord(word[0]))   # @print
`,
    'pl-text-utf8': prog`
s = "aéन🙂"   # @start,char
print(len(s))   # @count
`,
    'pl-text-escape': prog`
s = "a\t\"b"   # @start,plain,pair
print(s)   # @print
`,
    'pl-text-join': prog`
name = "Asha"   # @start
score = 92   # @number
line = name + ": " + str(score)   # @convert,join
print(line)   # @print
`,
    'pl-text-change': prog`
s = "cat"   # @start
t = "b" + s[1:]   # @change
print(s, t)   # @print
`,
  },
  syntax: {
    bytes: [
      ['len', 'how many there are: 18'],
      '(',
      ['s', 'the text नमस्ते'],
      '.',
      ['encode()', 'the text as a row of UTF-8 bytes'],
      ')',
    ],
    code: [
      ['ord', 'the code of one character: 65'],
      '(',
      ['"A"', 'a text of length 1'],
      ')',
    ],
    length: [
      ['len', 'counts characters: 6'],
      '(',
      ['"नमस्ते"', 'a text'],
      ')',
    ],
    escape: [
      '"',
      ['C:', 'ordinary characters'],
      ['\\\\', 'two typed, one kept: a backslash'],
      ['docs', 'ordinary again'],
      '"',
    ],
    template: [
      ['f', 'text with gaps'],
      '"',
      ['{name}', 'replaced by what the variable holds'],
      ': ',
      ['{score}', 'numbers work too'],
      '"',
    ],
    equal: [
      ['a', 'one text'],
      ' ',
      ['==', 'same letters?'],
      ' ',
      ['b', 'the other text'],
    ],
  },
  bridge: {
    characters: {
      code: 'ord("A")\nchr(ord("A") + 1)',
      rows: {
        type: { none: true, instead: 'No type of its own: a text of length 1.' },
        quote: { code: '"A"', look: '"A"', note: 'Single and double quotes mean the same.' },
        code: { code: 'ord("A")', look: 'ord' },
        next: { code: 'chr(ord("A") + 1)', look: 'chr' },
      },
    },
    lengths: {
      code: 'len(s)',
      rows: {
        length: { code: 'len(s)', look: 'len(s)', means: 'points', note: 'Counts characters.' },
        chars: { code: 'len(s)', look: 'len(s)' },
        bytes: { code: 'len(s.encode())', look: 'encode()' },
      },
    },
    literals: {
      code: '"say \\"hi\\""\n"C:\\\\docs"\nr"C:\\docs"',
      rows: {
        quote: { code: '"say \\"hi\\""', look: '\\"' },
        back: { code: '"C:\\\\docs"', look: '\\\\' },
        raw: { code: 'r"C:\\docs"', look: 'r"…"' },
        many: { code: '"""one\ntwo"""', look: '"""' },
      },
    },
    joining: {
      code: 'a + b\nstr(n)',
      rows: {
        join: { code: 'a + b', look: 'a + b' },
        number: { code: 'str(n)', look: 'str' },
        template: { code: 'f"{name}: {n}"', look: 'f"…"' },
      },
    },
    changing: {
      code: 'a == b\nt = "b" + s[1:]',
      rows: {
        same: { code: 'a == b', look: '==' },
        order: { code: 'a < b', look: '<' },
        change: { code: 't = "b" + s[1:]', look: '"b" + …', means: 'new', note: 'Makes a new text.' },
        upper: { code: 's.upper()', look: 'upper' },
      },
    },
  },
  labs: {
    'two-on': {
      code: prog`
print(chr(ord("A") + 2))
`,
      out: 'C\n',
    },
    namaste: {
      code: prog`
s = "नमस्ते"
print(len(s))
`,
      out: '6\n',
      ask: { options: ['18', '4', '1', '6'], answer: 3, miss: ['That is how many bytes it takes. Your language counts characters here.', 'On screen you see fewer shapes. Some are made of two characters.', 'It is one word, but the question is its length.', ''], why: 'There are 6 characters: न, म, स, a joining sign, त and a vowel sign. On screen some of them melt together.' },
    },
    'count-escape': {
      code: prog`
s = "a\tb"
print(len(s))
`,
      out: '3\n',
    },
    'one-two': {
      code: prog`
a = "1"
b = "2"
print(a + b)
`,
      out: '12\n',
    },
    zebra: {
      code: prog`
a = "Zebra"
b = "apple"
print(a < b)
`,
      out: 'True\n',
      ask: { options: ['False', 'True'] },
    },
  },
  breaks: {
    'next-letter': {
      code: prog`
print("A" + 1)
`,
      line: 1,
      kind: 'runtime',
      shows: 'Traceback (most recent call last):\n  File "main.py", line 1, in <module>\n    print("A" + 1)\n          ~~~~^~~\nTypeError: can only concatenate str (not "int") to str',
      match: 'can only concatenate str',
      why: 'Text and a number can\'t be added. Go to the code with ord, add, and come back with chr.',
      fix: prog`
print(chr(ord("A") + 1))
`,
      out: 'B\n',
    },
    face: { none: true, instead: 'Python counts characters, so one emoji has length 1. C and Go say 4, Java and JavaScript say 2.' },
    path: {
      code: prog`
print("D:\notes")
`,
      line: 1,
      kind: 'wrong',
      shows: 'D:\notes\n',
      why: '\\n is a new line, even in the middle of a path. Type the backslash twice.',
      fix: prog`
print("D:\\notes")
`,
      out: 'D:\\notes\n',
    },
    total: {
      code: prog`
print("Total: " + 3 + 4)
`,
      line: 1,
      kind: 'runtime',
      shows: 'Traceback (most recent call last):\n  File "main.py", line 1, in <module>\n    print("Total: " + 3 + 4)\n          ~~~~~~~~~~^~~\nTypeError: can only concatenate str (not "int") to str',
      match: 'can only concatenate str',
      why: '+ won\'t join a text and a number. A template does it for you.',
      fix: prog`
print(f"Total: {3 + 4}")
`,
      out: 'Total: 7\n',
    },
    classic: {
      code: prog`
s = "cat"
s[0] = "b"
print(s)
`,
      line: 2,
      kind: 'runtime',
      shows: 'Traceback (most recent call last):\n  File "main.py", line 2, in <module>\n    s[0] = "b"\n    ~^^^\nTypeError: \'str\' object does not support item assignment',
      match: 'does not support item assignment',
      why: 'A Python text never changes. Make a new one, and let s point to it.',
      fix: prog`
s = "cat"
s = "b" + s[1:]
print(s)
`,
      out: 'bat\n',
    },
  },
  arrange: {
    'three-on': {
      lines: [
        'code = ord("a")',
        'code = code + {{3|2|4}}',
        'print(chr(code))',
      ],
      out: 'd\n',
    },
    build: {
      before: 'line = "Asha"',
      lines: [
        'line += {{": "|" : "|":"}}',
        'line += "92"',
        'print(line)',
      ],
      out: 'Asha: 92\n',
    },
  },
  makes: {
    twice: {
      starter: prog`
# This part reads d.
d = input()

print(ord(d) * 2)
`,
      idiom: '`int(d)` reads one digit or a whole number, just the same.',
    },
    room: {
      starter: prog`
# This part reads s.
s = input()

left = 20
print(s, left)
`,
      idiom: '`encode()` means UTF-8 unless you say something else.',
    },
    quoted: {
      starter: prog`
# This part reads name.
name = input()

print(name)
`,
      idiom: 'For paths, `pathlib` joins the pieces with the right sign for you.',
    },
    report: {
      starter: prog`
# This part reads name, right and total.
name, right, total = input().split()

print(f"{name}")
`,
      idiom: 'An f-string, just like this.',
    },
    hat: {
      starter: prog`
# This part reads s.
s = input()

print(s)
`,
      idiom: '`s.replace("c", "h", 1)` works for cat only. Slicing works for every text.',
    },
  },
  questions: {
    'pt-lit-count': { code: '"x\\ny\\\\"' },
  },
}
export default pack
