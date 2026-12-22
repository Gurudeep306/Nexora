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
}
export default solutions
