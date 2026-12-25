import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

/** Booleans and conditions: the tasks solved in Python. */
const solutions: PackSolutions = {
  pass: prog`
marks = int(input())
passed = marks >= 40
print("yes" if passed else "no")
`,
  leap: prog`
year = int(input())
leap = (year % 4 == 0 and year % 100 != 0) or year % 400 == 0
print("yes" if leap else "no")
`,
  average: prog`
total, count = map(int, input().split())
good = count != 0 and total / count >= 40
print("yes" if good else "no")
`,
  digits: prog`
n = int(input())
two = n >= 10 and n <= 99
print("yes" if two else "no")
`,
  left: prog`
left = int(input())
some = left > 0
print("yes" if some else "no")
`,
}
export default solutions
