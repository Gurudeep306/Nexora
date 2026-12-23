import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'python',
  starter: prog`
secret = int(input())
guess = int(input())
print(guess)
`,
  idioms: {
    answer: 'One chain: `if`, `elif`, `else`. The last case needs no question.',
    again: 'Call the boolean `found`, and `while not found:` reads like a sentence.',
    seven: 'A small choice inside a line: `"try" if used == 1 else "tries"`.',
    close: 'A text times a number repeats it, so no second loop is needed.',
    parking: '`min(price, 100)` stops the price in one word.',
    board: '`print(…, end="")` stays on the line; an empty `print()` ends the row.',
  },
  tasks: {
    parking: {
      starter: prog`
cars = int(input())
hours = [int(w) for w in input().split()]
print(cars, hours)
`,
    },
    board: {
      starter: prog`
n = int(input())
print(n)
`,
    },
  },
  questions: {
    points: { code: 'age = {=age}\npoints = 0\nif age >= 12:\n    points += 1\nif age < 12 or age > 60:\n    points += 10\nif not age < 18:\n    points += 100\nprint(points)' },
    triangle: { code: 'count = 0\nfor r in range(1, {=n} + 1):\n    for c in range(1, r + 1):\n        count += 1\nprint(count)' },
    chain: { code: 'n = {=n}\nif n >= {=a}:\n    print("{=x}")\nelif n >= {=b}:\n    print("{=y}")\nelse:\n    print("{=z}")' },
    sum: { code: 'total = 0\nfor i in range(1, {=n}):\n    total += i\nprint(total)', line: 2, fix: 'for i in range(1, {=n} + 1):', why: '`range` stops one before its end, so {=n} is never added.' },
    guard: {
      code: 'x = 0\nif x {=cmp} 0 {=op} 10 / x > 2:\n    print("yes")\nelse:\n    print("no")',
      prints: ['no\n', 'yes\n'],
      forms: [{ with: { cmp: '!=', op: 'and' } }, { with: { cmp: '==', op: 'or' } }],
    },
    halves: { code: 'n = {=n}\nrounds = 0\nwhile n > 1:\n    n = n // 2\n    rounds += 1\nprint(rounds, n)' },
    stairs: { code: 'for r in range(1, {=n} + 1):\n    for c in range(1, {=n} + 1):\n        print("*", end="")\n    print()', line: 2, fix: '    for c in range(1, r + 1):', why: 'Every row gets {=n} stars. The inner loop has to end at the number of the row.' },
    'two-ifs': { code: 'n = {=n}\nif n % 3 == 0:\n    n = n + 1\nif n % 2 == 0:\n    n = n + 10\nprint(n)' },
    largest: { code: 'temps = [{=a}, {=b}, {=c}]\nbest = 0\nfor t in temps:\n    if t > best:\n        best = t\nprint(best)', line: 2, fix: 'best = temps[0]', why: 'All of them are below 0, so nothing ever beats the 0. Start with the first number of the list.' },
    skip: { code: 'total = 0\nfor i in range(1, 11):\n    if i % 2 == 0:\n        continue\n    if i > {=m}:\n        break\n    total += i\nprint(total)' },
  },
}
export default pack
