import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/** if, else and switch: the wrong programs each task has a reply for, in Python. Only the checker reads them. */
const slips: PackSlips = {
  result: {
    edge: prog`
marks = int(input())
if marks > 40:
    print("pass")
else:
    print(f"needs {40 - marks} more")
`,
    minus: prog`
marks = int(input())
if marks >= 40:
    print("pass")
else:
    print(f"needs {marks - 40} more")
`,
    both: prog`
marks = int(input())
if marks >= 40:
    print("pass")
print(f"needs {40 - marks} more")
`,
  },
  fare: {
    order: prog`
age = int(input())
if age < 60:
    print("20")
elif age < 18:
    print("10")
elif age < 5:
    print("0")
else:
    print("10")
`,
    apart: prog`
age = int(input())
if age < 5:
    print("0")
if age < 18:
    print("10")
if age < 60:
    print("20")
else:
    print("10")
`,
  },
  days: {
    six: prog`
day = int(input())
match day:
    case 1 | 2 | 3 | 4 | 5 | 6:
        print("weekday")
    case 7:
        print("weekend")
    case _:
        print("no such day")
`,
    below: prog`
day = int(input())
if day < 6:
    print("weekday")
elif day < 8:
    print("weekend")
else:
    print("no such day")
`,
  },
  bigger: {
    smaller: prog`
a, b = map(int, input().split())
bigger = a if a < b else b
print(bigger)
`,
    zero: prog`
a, b = map(int, input().split())
bigger = a if a > 0 else b
print(bigger)
`,
    tie: prog`
a, b = map(int, input().split())
if a > b:
    print(a)
if b > a:
    print(b)
`,
  },
  door: {
    age: prog`
ticket, age = map(int, input().split())
if age < 18:
    print("too young")
elif ticket == 1:
    print("come in")
else:
    print("buy a ticket")
`,
    edge: prog`
ticket, age = map(int, input().split())
if ticket == 1:
    if age > 18:
        print("come in")
    else:
        print("too young")
else:
    print("buy a ticket")
`,
  },
}
export default slips
