import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'python',
  tasks: {
    better: {
      starter: prog`
# This part reads the old marks and the new ones.
input()
old_marks = [int(word) for word in input().split()]
new_marks = [int(word) for word in input().split()]

count = 0
gained = 0
# your code here
print(count, gained)
`,
      idiom: '`zip` hands out the pairs, so no position is needed.',
    },
    bicycle: {
      starter: prog`
# This part reads price and money, day by day.
price = int(input())
money = [int(word) for word in input().split()]

day = 0  # your code here
print(day if day > 0 else "not yet")
`,
      idiom: '`accumulate(money)` from `itertools` hands out the growing sum, one step at a time.',
    },
    'short-name': {
      starter: prog`
# This part reads the line name.
name = input()

print(name)  # your code here
`,
      idiom: 'Filter and map share one line in a comprehension: `if` keeps, the front part changes.',
    },
    'empty-shop': {
      starter: prog`
# This part reads the visits: a list of pairs.
visits = []
for _ in range(int(input())):
    begin, end = map(int, input().split())
    visits.append((begin, end))

empty = 0  # your code here
print(empty)
`,
      idiom: 'Tuples compare by their first part, then by the second. So plain `sort()` is all it takes.',
    },
  },
}
export default pack
