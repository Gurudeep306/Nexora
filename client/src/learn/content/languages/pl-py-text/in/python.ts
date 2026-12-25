import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* f-strings, re and datetime. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-py-txt-format': prog`
x = {=x}
print(f"{x}")          # @plain
print(f"{x:.2f}")      # @point
print(f"{x:,.2f}")     # @comma
print(f"|{x:>10,.2f}|") # @pad
# in a column   @after
`,
    'pl-py-txt-search': prog`
s = "{=s}"             # @start
m = re.search(
    r"\d+", s)         # @try,hit,more

if m:
    print(m.group())   # @done
else:
    print(m)           # @none
`,
    'pl-py-txt-groups': prog`
s = "{=s}"        # @start
print(re.sub(
    r"(\d{4})-"   # @group
    r"(\d\d)-"    # @group
    r"(\d\d)",    # @group
    r"\3/\2/\1",  # @put
    s))           # @after
`,
    'pl-py-txt-days': prog`
d = date.fromisoformat(
    "{=s}")             # @start

d += timedelta(days={=n}) # @day

print(d)                # @after
`,
  },
  syntax: {
    spec: [
      'f"{price',
      [':', 'from here on: how to print it'],
      ['>', 'to the right; < is left, ^ the middle'],
      ['10', 'at least this wide'],
      [',', 'a comma every three digits'],
      ['.2', 'two digits after the point'],
      ['f', 'as a decimal number, not 1.2e+03'],
      '}"',
    ],
    pattern: [
      're.search(',
      ['r', 'raw: leave my backslashes alone'],
      '"',
      ['[A-Z]', 'one capital letter'],
      ['\\d+', 'digits, one or more'],
      ['\\s*', 'spaces, any number, even none'],
      ['(km|m)', 'km or m'],
      ['\\b', 'here a word ends'],
      '", text)',
    ],
    sub: [
      'm = re.search(r"',
      ['(?P<h>\\d+)', 'a group with the name h'],
      ':(?P<m>\\d+)", s)\n',
      ['m["h"]', 'what the group h matched, as text'],
      '\n\n',
      ['re.sub(old, new, text)', 'a new text with every match replaced'],
      '\n',
      ['r"\\1"', 'in the new part: what group 1 matched'],
    ],
    datetime: [
      'from datetime import date, datetime, timedelta\n\n',
      ['datetime.strptime(s, "%d/%m/%Y")', 'reads text; the codes say what stands where'],
      '\nd = ',
      ['date(2026, 12, 23)', 'year, month, day'],
      '\n',
      ['d + timedelta(days=3)', 'a new date, three days later'],
      '\n',
      ['(exam - d).days', 'two dates apart, in whole days'],
      '\n',
      ['f"{d:%d %B}"', 'writes it: 23 December'],
    ],
  },
  bridge: {},
  labs: {
    three: {
      code: prog`
n = 7
share = 0.256
print(f"{n:03d} {share:.1%}")
`,
      out: '007 25.6%\n',
    },
    where: {
      code: prog`
import re

finds = [re.match, re.search,
         re.fullmatch]
for find in finds:
    m = find(r"\d+", "bus 42")
    a = "yes" if m else "no"
    print(a, end=" ")
print()
`,
      out: 'no yes no \n',
    },
    swap: {
      code: prog`
import re

print(re.sub(r"(\w+), (\w+)",
             r"\2 \1",
             "Rao, Asha"))
`,
      out: 'Asha Rao\n',
    },
    between: {
      code: prog`
from datetime import date

a = date(2027, 2, 28)
b = date(2027, 3, 1)
print((b - a).days)
`,
      out: '1\n',
    },
  },
  breaks: {
    'no-f': {
      code: prog`
price = 12500
text = f"Rs {price:.2}"
print(text)
`,
      line: 2,
      kind: 'compile',
      shows: 'Traceback (most recent call last):\n  File "main.py", line 2, in <module>\n    text = f"Rs {price:.2}"\n                ^^^^^^^^^^\nValueError: Precision not allowed in integer format specifier',
      match: 'ValueError: Precision not allowed in integer format specifier',
      why: '.2 alone does not say "two decimals". The f does, and it also turns an int into a decimal number.',
      fix: prog`
price = 12500
text = f"Rs {price:.2f}"
print(text)
`,
      out: 'Rs 12500.00\n',
    },
    'at-start': {
      code: prog`
import re

text = "room 42"
m = re.match(r"\d+", text)
print(m.group())
`,
      line: 4,
      kind: 'compile',
      shows: "Traceback (most recent call last):\n  File \"main.py\", line 5, in <module>\n    print(m.group())\n          ^^^^^^^\nAttributeError: 'NoneType' object has no attribute 'group'",
      match: "AttributeError: 'NoneType' object has no attribute 'group'",
      why: 'match looks only at the start, finds an r there, and gives None. The error comes one line later, where None is used.',
      fix: prog`
import re

text = "room 42"
m = re.search(r"\d+", text)
print(m.group())
`,
      out: '42\n',
    },
    greedy: {
      code: prog`
import re

s = "<b>so</b> <i>good</i>"
clean = re.sub(r"<.*>", "", s)
print(clean)
`,
      line: 4,
      kind: 'wrong',
      shows: '\n',
      why: '.* runs to the last > of the line, so one match swallowed it all. With .*? it stops at the first one.',
      fix: prog`
import re

s = "<b>so</b> <i>good</i>"
clean = re.sub(r"<.*?>", "", s)
print(clean)
`,
      out: 'so good\n',
    },
    swapped: {
      code: prog`
from datetime import datetime

text = "05/12/2026"
d = datetime.strptime(
    text, "%m/%d/%Y")
print(f"{d:%d %B}")
`,
      line: [5, 4],
      kind: 'wrong',
      shows: '12 May\n',
      why: 'The codes say month first, so 05 became May. No error, because 12 is a fine day. In India the day comes first.',
      fix: prog`
from datetime import datetime

text = "05/12/2026"
d = datetime.strptime(
    text, "%d/%m/%Y")
print(f"{d:%d %B}")
`,
      out: '05 December\n',
    },
  },
  arrange: {
    times: {
      before: 'import re\n\ntext = "The bus leaves at 9:30."',
      lines: ['m = re.{{search|match}}(r"(\\d+):(\\d+)", text)', 'h = int(m.group({{1|0}}))', 'mins = int(m.group({{2|1}}))', 'print(h * 60 + mins)'],
      out: '570\n',
      free: [[1, 2]],
    },
    column: {
      lines: ['for name, km in [("Pune", 148), ("Goa", 588)]:', '    left = f"{name:{{<|>}}6}"', '    right = f"{km:{{>|<}}5}"', '    print(left + right + "|")'],
      out: 'Pune    148|\nGoa     588|\n',
      free: [[1, 2]],
    },
  },
  makes: {
    bill: {
      starter: 'import sys\n\nfor line in sys.stdin:\n    item, price = line.split()\n    print(item, price)\n',
      idiom: 'f-strings are the normal way since Python 3.6. You will meet `%` and `.format()` in older code.',
    },
    spent: {
      starter: 'import re\n\ntext = input()\n# your code here\n',
      idiom: '`re.finditer` gives the matches one by one, with their places in the text.',
    },
    hide: {
      starter: 'import re\nimport sys\n\nfor line in sys.stdin:\n    print(line, end="")\n',
      idiom: 'Test a pattern on texts it must **not** change, too. That is where most patterns fail.',
    },
    exam: {
      starter: 'from datetime import datetime\n\ntoday = input()\nexam = input()\n# your code here\n',
      idiom: 'For dates in files and between programs, use `2026-12-23`: `date.fromisoformat` reads it, and it sorts correctly.',
    },
  },
}
export default pack
