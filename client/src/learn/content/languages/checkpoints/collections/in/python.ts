import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'python',
  starter: prog`
n = int(input())
for _ in range(n):
    item, pieces, price = input().split()
    print(item, int(pieces), int(price))
`,
  idioms: {
    sum: 'Work out `money` once per sale. The next steps need it too.',
    biggest: 'Two values can change in one line: `best, best_item = money, item`.',
    items: 'A `dict` keeps the order in which things were added, so no extra list is needed.',
    top: '`sorted(…, key=sold.get, reverse=True)[:3]`: sort, turn around, take three.',
    seats: '`"." * k in row` asks the whole question at once.',
    both: '`sorted(set(first) & set(second))`: what is in both, in order.',
  },
  tasks: {
    seats: { starter: prog`
rows, k = map(int, input().split())
hall = [input() for _ in range(rows)]
print(hall, k)
` },
    both: { starter: prog`
first = input().split()
second = input().split()
print(first, second)
` },
  },
  questions: {
    places: { code: 'xs = [{=a}, {=b}, {=c}, {=d}]\nxs[1] = xs[2]\nprint(xs[1] + xs[3])' },
    fields: { code: 'line = "{=s}"\npieces = line.split(",")\nprint(len(pieces))' },
    all: { code: 'xs = [{=a}, {=b}, {=c}]\ntotal = 0\nfor i in range(1, len(xs)):\n    total += xs[i]\nprint(total)', line: 3, fix: 'for i in range(len(xs)):', why: 'The first number is at place 0. Starting at 1 leaves it out.' },
    column: { code: 'grid = [[1, 2, 3], [4, 5, 6]]\ntotal = 0\nfor row in grid:\n    total += row[{=c}]\nprint(total)' },
    letters: { code: 'count = {}\nfor ch in "{=w}":\n    count[ch] = count.get(ch, 0) + 1\nprint(count["{=x}"], len(count))' },
    cheaper: { code: 'total = 0\nfor p in [{=a}, {=b}, {=c}]:\n    if p < 100:\n        continue\n    total += p - 10\nprint(total)' },
    tea: { code: 'sales = [("tea", {=a}), ("pen", {=b}), ("tea", {=c})]\nsold = {"tea": 0, "pen": 0}\nfor item, pieces in sales:\n    sold[item] = pieces\nprint(sold["tea"])', line: 4, fix: '    sold[item] += pieces', why: 'The second tea replaces the first one. The new pieces have to be added to the old.' },
    around: { code: 'word = "{=w}"\nout = ""\nfor ch in word:\n    out = ch + out\nprint(out)' },
    marks: { code: 'marks = [{=a}, {=b}, {=c}]\nmarks.sort()\nprint(*marks)', line: 2, fix: 'marks.sort(reverse=True)', why: 'Sorting goes from small to large, unless you say otherwise.' },
    different: { code: 'seen = set()\nfor x in [{=a}, {=b}, {=c}, {=d}, {=e}]:\n    seen.add(x)\nprint(len(seen))' },
  },
}
export default pack
