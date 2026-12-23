import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  cube: prog`
def cube(n):
    return n * n * n


n = int(input())
print(cube(n))
`,
  order: prog`
def order(a, b):
    if a < b:
        return a, b
    return b, a


a, b = map(int, input().split())
low, high = order(a, b)
print(low, high)
`,
  total: prog`
def total(price, percent=18):
    return price + price * percent // 100


numbers = [int(word) for word in input().split()]
if len(numbers) == 1:
    print(total(numbers[0]))
else:
    print(total(numbers[0], numbers[1]))
`,
  four: prog`
def max2(a, b):
    if a > b:
        return a
    return b


def max4(a, b, c, d):
    return max2(max2(a, b), max2(c, d))


a, b, c, d = map(int, input().split())
print(max4(a, b, c, d))
`,
  area: prog`
def area_rect(w, h):
    return w * h


def area_square(side):
    return area_rect(side, side)


sizes = [int(word) for word in input().split()]
if len(sizes) == 2:
    print(area_rect(sizes[0], sizes[1]))
else:
    print(area_square(sizes[0]))
`,
}
export default solutions
