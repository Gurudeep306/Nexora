import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/python'

/** Wrong programs with a reply of their own (pages.ts, `slips`). Only the checker reads them. */
const slips: PackSlips = {
  power: {
    'one-b': prog`
def power(b, e):
    if e == 0:
        return 1
    return b


b, e = map(int, input().split())
print(power(b, e))
`,
    adds: prog`
def power(b, e):
    if e == 0:
        return 1
    return b + power(b, e - 1)


b, e = map(int, input().split())
print(power(b, e))
`,
    times: swap(solutions.power, ['b * power(b, e - 1)', 'b * e']),
    zero: swap(solutions.power, ['return 1\n', 'return 0\n']),
    'never-smaller': swap(solutions.power, ['b, e - 1', 'b, e']),
  },
  digits: {
    ones: prog`
def digits(n):
    if n < 10:
        return 1
    return digits(n // 10)


print(digits(int(input())))
`,
    'digit-values': prog`
def digits(n):
    if n < 10:
        return 1
    return n % 10 + digits(n // 10)


print(digits(int(input())))
`,
    'one-short': swap(solutions.digits, ['return 1\n    return', 'return 0\n    return']),
  },
  there: {
    'way-down': prog`
def there_and_back(n):
    print(n)
    if n == 1:
        return
    there_and_back(n - 1)


there_and_back(int(input()))
`,
    'ones-twice': prog`
def there_and_back(n):
    if n == 0:
        return
    print(n)
    there_and_back(n - 1)
    print(n)


there_and_back(int(input()))
`,
    'side-by-side': swap(solutions.there, ['there_and_back(n - 1)\n    print(n)', 'print(n)\n    there_and_back(n - 1)']),
    'one-behind': swap(solutions.there, ['there_and_back(n - 1)\n    print(n)', 'there_and_back(n - 1)\n    print(n - 1)']),
  },
  climb: {
    'one-way': prog`
def climb(n):
    if n <= 1:
        return 1
    return climb(n - 1)


print(climb(int(input())))
`,
    'none-left': prog`
def climb(n):
    if n <= 1:
        return n
    return climb(n - 1) + climb(n - 2)


print(climb(int(input())))
`,
    'plus-one': swap(solutions.climb, ['climb(n - 1) + climb(n - 2)', 'climb(n - 1) + 1']),
  },
  loop: {
    'only-n': prog`
# if n is 0: 0, else n + up_to(n - 1)
def up_to(n):
    total = 0
    total += n
    return total


print(up_to(int(input())))
`,
    'before-n': prog`
# if n is 0: 0, else n + up_to(n - 1)
def up_to(n):
    total = 0
    for k in range(1, n):
        total += k
    return total


print(up_to(int(input())))
`,
    'n-each-time': swap(solutions.loop, ['total += k', 'total += n']),
    'first-round': swap(solutions.loop, ['        total += k\n    return total', '        total += k\n        return total']),
  },
}
export default slips
