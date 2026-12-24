import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/python'

/** Wrong programs with a reply of their own (pages.ts, `slips`). Only the checker reads them. */
const slips: PackSlips = {
  cube: {
    square: prog`
def cube(n):
    return n * n


n = int(input())
print(cube(n))
`,
    'times-three': prog`
def cube(n):
    return n * 3


n = int(input())
print(cube(n))
`,
    prints: swap(solutions.cube, ['return n * n * n', 'print(n * n * n)']),
    none: swap(solutions.cube, ['return n * n * n', 'n * n * n']),
  },
  order: {
    'as-given': prog`
def order(a, b):
    # give back the smaller, then the larger
    return a, b


a, b = map(int, input().split())
low, high = order(a, b)
print(low, high)
`,
    'always-swaps': prog`
def order(a, b):
    # give back the smaller, then the larger
    return b, a


a, b = map(int, input().split())
low, high = order(a, b)
print(low, high)
`,
    sign: swap(solutions.order, ['a < b', 'a * a < b * b']),
  },
  four: {
    'first-two': prog`
def max2(a, b):
    if a > b:
        return a
    return b


def max4(a, b, c, d):
    # only call max2 in here
    return max2(a, b)


a, b, c, d = map(int, input().split())
print(max4(a, b, c, d))
`,
    'first-three': prog`
def max2(a, b):
    if a > b:
        return a
    return b


def max4(a, b, c, d):
    return max2(max2(a, b), c)


a, b, c, d = map(int, input().split())
print(max4(a, b, c, d))
`,
    'last-two': swap(solutions.four, ['max2(max2(a, b), max2(c, d))', 'max2(c, d)']),
  },
  area: {
    side: prog`
def area_rect(w, h):
    return w * h


def area_square(side):
    return side


sizes = [int(word) for word in input().split()]
if len(sizes) == 2:
    print(area_rect(sizes[0], sizes[1]))
else:
    print(area_square(sizes[0]))
`,
    around: prog`
def area_rect(w, h):
    return w * h


def area_square(side):
    return 4 * side


sizes = [int(word) for word in input().split()]
if len(sizes) == 2:
    print(area_rect(sizes[0], sizes[1]))
else:
    print(area_square(sizes[0]))
`,
    twice: swap(solutions.area, ['area_rect(side, side)', '2 * side']),
  },
  total: {
    rupees: prog`
def total(price, percent=18):
    return price + percent


numbers = [int(word) for word in input().split()]
if len(numbers) == 1:
    print(total(numbers[0]))
else:
    print(total(numbers[0], numbers[1]))
`,
    'tax-only': prog`
def total(price, percent=18):
    return price * percent // 100


numbers = [int(word) for word in input().split()]
if len(numbers) == 1:
    print(total(numbers[0]))
else:
    print(total(numbers[0], numbers[1]))
`,
    zero: prog`
def total(price, percent=18):
    percent = percent or 18
    return price + price * percent // 100


numbers = [int(word) for word in input().split()]
if len(numbers) == 1:
    print(total(numbers[0]))
else:
    print(total(numbers[0], numbers[1]))
`,
    decimal: swap(solutions.total, ['percent // 100', 'percent / 100']),
    early: swap(solutions.total, ['price * percent // 100', 'price // 100 * percent']),
  },
}
export default slips
