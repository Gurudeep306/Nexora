import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  power: prog`
def power(b, e):
    if e == 0:
        return 1
    return b * power(b, e - 1)


b, e = map(int, input().split())
print(power(b, e))
`,
  digits: prog`
def digits(n):
    if n < 10:
        return 1
    return 1 + digits(n // 10)


print(digits(int(input())))
`,
  there: prog`
def there_and_back(n):
    print(n)
    if n == 1:
        return
    there_and_back(n - 1)
    print(n)


there_and_back(int(input()))
`,
  climb: prog`
def climb(n):
    if n <= 1:
        return 1
    return climb(n - 1) + climb(n - 2)


print(climb(int(input())))
`,
  loop: prog`
# if n is 0: 0, else n + up_to(n - 1)
def up_to(n):
    total = 0
    for k in range(1, n + 1):
        total += k
    return total


print(up_to(int(input())))
`,
}
export default solutions
