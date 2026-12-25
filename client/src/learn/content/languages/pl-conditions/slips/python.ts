import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/** Conditions: the wrong programs each task has a reply for, in Python. Only the checker reads them. */
const slips: PackSlips = {
  pass: {
    edge: prog`
marks = int(input())
passed = marks > 40
print("yes" if passed else "no")
`,
    reversed: prog`
marks = int(input())
passed = marks < 40
print("yes" if passed else "no")
`,
  },
  digits: {
    ends: prog`
n = int(input())
two = n > 10 and n < 99
print("yes" if two else "no")
`,
    or: prog`
n = int(input())
two = n >= 10 or n <= 99
print("yes" if two else "no")
`,
  },
  leap: {
    four: prog`
year = int(input())
leap = year % 4 == 0
print("yes" if leap else "no")
`,
    century: prog`
year = int(input())
leap = year % 4 == 0 and year % 100 != 0
print("yes" if leap else "no")
`,
  },
  average: {
    above: prog`
total, count = map(int, input().split())
good = count != 0 and total / count > 40
print("yes" if good else "no")
`,
    zero: prog`
total, count = map(int, input().split())
good = count == 0 or total / count >= 40
print("yes" if good else "no")
`,
    late: prog`
total, count = map(int, input().split())
good = total / count >= 40 and count != 0
print("yes" if good else "no")
`,
  },
  left: {
    none: prog`
left = int(input())
some = left >= 0
print("yes" if some else "no")
`,
    two: prog`
left = int(input())
some = left > 1
print("yes" if some else "no")
`,
    minus: prog`
left = int(input())
some = left != 0
print("yes" if some else "no")
`,
  },
}
export default slips
