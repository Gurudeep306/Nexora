import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'python',
  tasks: {
    inside: {
      starter: prog`
# This part reads the names.
names = input().split()

inside = set()
# your code here
print(len(inside))
`,
      idiom: 'Sets have an operation for exactly this: `inside ^= {name}` turns "in" into "out" and back.',
    },
    socks: {
      starter: prog`
# This part reads the socks.
socks = input().split()

pairs = 0  # your code here
print(pairs)
`,
      idiom: '`Counter(socks)` from `collections` counts in one step. Then `sum(n // 2 for n in count.values())`.',
    },
    letters: {
      starter: prog`
# This part reads the names.
names = input().split()

print(names[0])  # your code here
`,
      idiom: '`groups.setdefault(letter, []).append(name)` makes the list when it is missing. `defaultdict(list)` does too.',
    },
    tickets: {
      starter: prog`
# This part reads the tickets into a map: next_city[start] is where that ticket goes.
words = input().split()
next_city = {}
for i in range(0, len(words), 2):
    next_city[words[i]] = words[i + 1]

print(words[0])  # your code here
`,
      idiom: 'Sets can be subtracted: `set(next_city) - set(next_city.values())` leaves just the first city.',
    },
  },
}
export default pack
