import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* pathlib, open, json and csv. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-py-fil-path': prog`
s = "{=p}"
first, *rest = s.split("/")
p = Path(first)       # @start
for part in rest:
    p = p / part      # @join

print(p.name)         # @name
print(p.stem,
      p.suffix)       # @ending
print(p.parent)       # @parent
# only a name   @after
`,
    'pl-py-fil-modes': prog`
modes = "{=m}".split()    # @start
xs = "tea bus pen egg".split()

for m, x in zip(modes, xs):
    with open("list.txt",
              m) as f:   # @wipe
        f.write(x + "\n") # @write

with open("list.txt") as f:
    print(f.read(), end="") # @after
`,
    'pl-py-fil-json': prog`
d = {"name": "{=w}",
     "ok": True,
     "note": None,
     "marks": ({=a})}  # @start

s = json.dumps(d)     # @dump

back = json.loads(s)  # @load
`,
    'pl-py-fil-csv': prog`
# one line of the file:
# {=s}
rows = csv.reader(f)  # @start

for row in rows:      # @cut,keep
    print(*row, sep="\n") # @end
`,
  },
  syntax: {
    path: [
      ['from pathlib import Path', 'it comes with Python'],
      '\n\np = Path("data") ',
      ['/', 'joins two parts with the right separator'],
      ' "marks.csv"\n',
      ['p.exists()', 'is there such a file or folder?'],
      '\n',
      ['p.read_text(encoding="utf-8")', 'the whole file as one text'],
      '\n',
      ['p.with_suffix(".json")', 'the same path with another ending'],
      '\n',
      ['Path("data").glob("*.csv")', 'all the files that fit'],
    ],
    open: [
      ['with', 'closes the file at the end, even after an error'],
      ' open(\n    "diary.txt", ',
      ['"a"', 'a adds, w starts again, r reads'],
      ',\n    ',
      ['encoding="utf-8"', 'how letters become bytes; always say it'],
      ',\n) as f:\n    ',
      ['f.write(line + "\\n")', 'write adds no line break by itself'],
      '\n    ',
      ['print(line, file=f)', 'print can write to a file, too'],
    ],
    json: [
      'import json\n\n',
      ['json.dumps(data)', 'value to text; s is for string'],
      '\n',
      ['json.loads(text)', 'text to value'],
      '\n\nwith open(\n    "d.json", "w",\n    encoding="utf-8",\n) as f:\n    ',
      ['json.dump(data, f', 'straight into an open file'],
      ',\n        ',
      ['indent=2', 'over several lines, easy to read'],
      ',\n        ',
      ['ensure_ascii=False', 'keeps ₹ and Hindi letters as they are'],
      ')',
    ],
    csv: [
      'import csv\n\nwith open(\n    "sales.csv", ',
      ['newline=""', 'csv takes care of line breaks itself'],
      ',\n    encoding="utf-8",\n) as f:\n    for row in ',
      ['csv.DictReader(f)', 'the first line gives the column names'],
      ':\n        ',
      ['row["city"]', 'a field by its name'],
      '\n        ',
      ['int(row["amount"])', 'every field is text until you change it'],
    ],
  },
  bridge: {},
  labs: {
    endings: {
      code: prog`
from pathlib import Path

p = Path("trip/photos.tar.gz")
print(p.stem, p.suffix)
`,
      out: 'photos.tar .gz\n',
    },
    returns: {
      code: prog`
from pathlib import Path

with open(
    "n.txt", "w",
    encoding="utf-8",
) as f:
    f.write("one")
    f.write("two")
text = Path("n.txt").read_text(
    encoding="utf-8")
print(text)
`,
      out: 'onetwo\n',
    },
    keys: {
      code: prog`
import json

text = json.dumps({1: "a"})
print(json.loads(text))
`,
      out: "{'1': 'a'}\n",
    },
    names: {
      code: prog`
import csv
import io

f = io.StringIO(
    'name,city\n'
    'Om,"Pune, MH"\n')
for row in csv.DictReader(f):
    print(row["city"])
`,
      out: 'Pune, MH\n',
    },
  },
  breaks: {
    plus: {
      code: prog`
from pathlib import Path

folder = Path("data")
file = folder + "marks.csv"
print(file)
`,
      line: 4,
      kind: 'compile',
      shows: 'Traceback (most recent call last):\n  File "main.py", line 4, in <module>\n    file = folder + "marks.csv"\n           ~~~~~~~^~~~~~~~~~~~~\nTypeError: unsupported operand type(s) for +: \'PosixPath\' and \'str\'',
      match: 'TypeError: unsupported operand type(s) for +',
      why: 'A Path is not a text, so + does not work. Path has given / a new job: it joins.',
      fix: prog`
from pathlib import Path

folder = Path("data")
file = folder / "marks.csv"
print(file)
`,
      out: 'data/marks.csv\n',
    },
    'in-loop': {
      code: prog`
notes = ["milk", "rice", "soap"]
for note in notes:
    with open(
        "notes.txt", "w",
        encoding="utf-8",
    ) as f:
        print(note, file=f)

with open(
    "notes.txt",
    encoding="utf-8",
) as f:
    print(*f.read().split())
`,
      line: [3, 4],
      kind: 'wrong',
      shows: 'soap\n',
      why: 'The file is opened anew for each note, and "w" wipes it each time. Open it once, and write all three.',
      fix: prog`
notes = ["milk", "rice", "soap"]
with open(
    "notes.txt", "w",
    encoding="utf-8",
) as f:
    for note in notes:
        print(note, file=f)

with open(
    "notes.txt",
    encoding="utf-8",
) as f:
    print(*f.read().split())
`,
      out: 'milk rice soap\n',
    },
    str: {
      code: prog`
import json

student = {"name": "Asha"}
text = str(student)
print(json.loads(text)["name"])
`,
      line: 4,
      kind: 'compile',
      shows: 'Traceback (most recent call last):\n  File "main.py", line 5, in <module>\n    print(json.loads(text)["name"])\n          ~~~~~~~~~~^^^^^^\n  …\njson.decoder.JSONDecodeError: Expecting property name enclosed in double quotes: line 1 column 2 (char 1)',
      match: 'JSONDecodeError: Expecting property name enclosed in double quotes: line 1 column 2 (char 1)',
      why: "str writes it the Python way, {'name': …}, with single quotes. That is not JSON. json.dumps writes real JSON.",
      fix: prog`
import json

student = {"name": "Asha"}
text = json.dumps(student)
print(json.loads(text)["name"])
`,
      out: 'Asha\n',
    },
    'all-text': {
      code: prog`
import csv
import io

f = io.StringIO(
    "name,score\n"
    "om,9\nzoya,85\n")
rows = csv.DictReader(f)
scores = [r["score"]
          for r in rows]
print(max(scores))
`,
      line: 8,
      kind: 'wrong',
      shows: '9\n',
      why: 'Every field of a CSV is text, and as text "9" comes after "85". Turn each one into a number while reading.',
      fix: prog`
import csv
import io

f = io.StringIO(
    "name,score\n"
    "om,9\nzoya,85\n")
rows = csv.DictReader(f)
scores = [int(r["score"])
          for r in rows]
print(max(scores))
`,
      out: '85\n',
    },
  },
  arrange: {
    rename: {
      before: 'from pathlib import Path\n',
      lines: ['folder = Path("out")', 'p = folder {{/|+}} "may.txt"', 'p = p.{{with_suffix|suffix}}(".pdf")', 'print(p)'],
      out: 'out/may.pdf\n',
    },
    visit: {
      before: 'import json\n\ntext = (\'{"name": "asha",\'\n        \' "visits": 4}\')',
      lines: ['data = json.{{loads|dumps}}(text)', 'data["visits"] += 1', 'text = json.{{dumps|loads}}(data)', 'print(text)'],
      out: '{"name": "asha", "visits": 5}\n',
    },
  },
  makes: {
    kinds: {
      starter: 'import sys\nfrom collections import Counter\nfrom pathlib import Path\n\nfor line in sys.stdin:\n    p = Path(line.strip())\n    print(p.name)\n',
      idiom: 'With real folders, `Path("photos").iterdir()` hands you the paths directly.',
    },
    size: {
      starter: 'text = input()\nprint(len(text), 0)  # your code here\n',
      idiom: 'For a file that is there already, `Path("note.txt").stat().st_size` gives the bytes without reading it.',
    },
    class: {
      starter: 'import json\n\nstudents = json.loads(input())\nprint(len(students))\n',
      idiom: '`data.get("mark")` when a field may be missing, `data["mark"]` when it must be there.',
    },
    'by-city': {
      starter: 'import csv\nimport sys\n\nfor row in csv.DictReader(sys.stdin):\n    print(row["item"])\n',
      idiom: 'Use DictReader over plain reader: the code still works when somebody moves a column.',
    },
  },
}
export default pack
