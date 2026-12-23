import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'python',
  tasks: {
    rounds: {
      starter: prog`
def rounds(n):
    return n   # your code here


# This part reads n.
n = int(input())

print(rounds(n))
`,
      idiom: '`-(-n // 2)` is a well-known trick to round up. `math.ceil(n / 2)` says it in words.',
    },
    brackets: {
      starter: prog`
def draw(n):
    pass  # your code here


# This part reads n.
n = int(input())

draw(n)
print()
`,
      idiom: 'Without recursion: `"(" * n + ")" * n`.',
    },
    mirror: {
      starter: prog`
def same(word):
    return len(word) == 1  # your code here


# This part reads word.
word = input()

print("yes" if same(word) else "no")
`,
      idiom: 'Without recursion: `word == word[::-1]`. The slice walks backwards.',
    },
    'exact-change': {
      starter: prog`
def can_pay(notes, i, price):
    return i == len(notes) or price == 0   # your code here


# This part reads price and notes.
price = int(input())
notes = [int(word) for word in input().split()]

paid = can_pay(notes, 0, price)
print("yes" if paid else "no")
`,
      idiom: '`itertools.combinations` can list every choice of notes. For many notes that takes long.',
    },
  },
}
export default pack
