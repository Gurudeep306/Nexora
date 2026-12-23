import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  bill: prog`
import sys

for line in sys.stdin:
    item, price = line.split()
    print(f"{item:<10}{float(price):>8.2f}")
`,
  spent: prog`
import re

text = input()
print(sum(int(n) for n in re.findall(r"\d+", text)))
`,
  hide: prog`
import re
import sys

for line in sys.stdin:
    print(re.sub(r"\b\d{8}(\d\d)\b", r"XXXXXXXX\1", line), end="")
`,
  exam: prog`
from datetime import datetime

today = datetime.strptime(input(), "%d-%m-%Y")
exam = datetime.strptime(input(), "%d-%m-%Y")
print(f"{(exam - today).days} {exam:%A}")
`,
}
export default solutions
