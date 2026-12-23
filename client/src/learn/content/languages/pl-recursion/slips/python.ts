import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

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
  },
}
export default slips
