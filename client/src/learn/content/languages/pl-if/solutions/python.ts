import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

/** if, else and switch: the tasks solved in Python. */
const solutions: PackSolutions = {
  result: prog`
marks = int(input())
if marks >= 40:
    print("pass")
else:
    print(f"needs {40 - marks} more")
`,
  fare: prog`
age = int(input())
if age < 5:
    print("0")
elif age < 18:
    print("10")
elif age < 60:
    print("20")
else:
    print("10")
`,
  days: prog`
day = int(input())
match day:
    case 1 | 2 | 3 | 4 | 5:
        print("weekday")
    case 6 | 7:
        print("weekend")
    case _:
        print("no such day")
`,
  bigger: prog`
a, b = map(int, input().split())
bigger = a if a > b else b
print(bigger)
`,
  door: prog`
ticket, age = map(int, input().split())
if ticket == 1:
    if age >= 18:
        print("come in")
    else:
        print("too young")
else:
    print("buy a ticket")
`,
}
export default solutions
