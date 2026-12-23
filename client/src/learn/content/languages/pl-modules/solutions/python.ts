import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  once: prog`
names = input().split()

loaded = set()
for name in names:
    if name in loaded:
        print("keep", name)
    else:
        print("load", name)
        loaded.add(name)
`,
  pairs: prog`
words = input().split()
pairs = [(words[i], words[i + 1]) for i in range(0, len(words), 2)]

circle = any((used, user) in pairs for user, used in pairs)
print("circle" if circle else "fine")
`,
  bulk: prog`
# ---- prices ----
def total(price, quantity):
    amount = price * quantity
    if quantity >= 5:
        amount -= 10
    return amount

# ---- main ----
price, quantity = [int(w) for w in input().split()]
print(total(price, quantity))
`,
  wallet: prog`
# ---- the module ----
_balance = 100

def take(amount):
    global _balance
    if amount > _balance:
        return -1
    _balance -= amount
    return _balance

# ---- main ----
for word in input().split():
    print(take(int(word)))
`,
}
export default solutions
