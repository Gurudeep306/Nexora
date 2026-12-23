import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  kinds: prog`
import sys
from collections import Counter
from pathlib import Path

count = Counter()
for line in sys.stdin:
    p = Path(line.strip())
    count[p.suffix.lower() or "none"] += 1
for ending, n in sorted(count.items()):
    print(ending, n)
`,
  size: prog`
text = input()
print(len(text), len(text.encode("utf-8")))
`,
  class: prog`
import json

students = json.loads(input())
marks = [s["mark"] for s in students if s.get("mark") is not None]
print(f"{sum(marks) / len(marks):.1f}")
`,
  'by-city': prog`
import csv
import sys
from collections import defaultdict

total = defaultdict(int)
for row in csv.DictReader(sys.stdin):
    total[row["city"]] += int(row["amount"])
for city, amount in sorted(total.items()):
    print(city, amount)
`,
}
export default solutions
