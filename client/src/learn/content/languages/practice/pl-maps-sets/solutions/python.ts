import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  inside: prog`
# This part reads the names.
names = input().split()

inside = set()
for name in names:
    if name in inside:
        inside.remove(name)
    else:
        inside.add(name)
print(len(inside))
`,
  socks: prog`
# This part reads the socks.
socks = input().split()

count = {}
for sock in socks:
    count[sock] = count.get(sock, 0) + 1
pairs = 0
for n in count.values():
    pairs += n // 2
print(pairs)
`,
  letters: prog`
# This part reads the names.
names = input().split()

groups = {}
for name in names:
    letter = name[0]
    if letter not in groups:
        groups[letter] = []
    groups[letter].append(name)
for letter in sorted(groups):
    print(letter, *groups[letter])
`,
  tickets: prog`
# This part reads the tickets into a map: next_city[start] is where that ticket goes.
words = input().split()
next_city = {}
for i in range(0, len(words), 2):
    next_city[words[i]] = words[i + 1]

reached = set(next_city.values())
city = ""
for start in next_city:
    if start not in reached:
        city = start
print(city)
while city in next_city:
    city = next_city[city]
    print(city)
`,
}
export default solutions
