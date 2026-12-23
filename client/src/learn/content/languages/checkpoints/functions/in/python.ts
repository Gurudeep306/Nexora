import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'python',
  starter: prog`
def energy(units):
    return 0


units = int(input())
print(f"Energy: {energy(units)}")
`,
  idioms: {
    energy: 'With a `return` in every case, no `else` is needed.',
    total: 'The functions work things out, and the lines below them print.',
    late: 'Two lines are enough: the simplest case, and one month plus the rest.',
    offer: '`min(first(amount), second(amount))` says it in one line.',
    tiles: 'The library has it too: `math.gcd(w, h)`.',
    repair: 'A function that changes a list usually hands nothing back.',
  },
  tasks: {
    tiles: { starter: prog`
w, h = map(int, input().split())
print(w, h)
` },
    repair: { starter: prog`
readings = [int(w) for w in input().split()]

print(*readings)
` },
  },
  questions: {
    inner: { top: 'def twice(n):\n    return n * 2\n\ndef more(n):\n    return n + 1', code: 'print({=f}({=g}({=n})))' },
    fresh: { top: 'def add(n):\n    total = 0\n    total += n\n    return total', code: 'add({=a})\nprint(add({=b}))' },
    steps: { top: 'def f(n):\n    if n == 0:\n        return 0\n    return n + f(n - 2)', code: 'print(f({=n}))' },
    lost: { top: 'def add_tax(p):\n    return p + 18', code: 'price = {=p}\nadd_tax(price)\nprint(price)', line: 5, fix: 'price = add_tax(price)', why: 'The function hands the new price back, but nobody keeps it. `price` is still {=p}.' },
    twice: { top: 'def double_it(n):\n    return n * 2\n\ndef again(f, n):\n    return f(f(n))', code: 'print(again(double_it, {=n}))' },
    leave: { top: 'def size(n):\n    if n > 10:\n        return 1\n    if n > 5:\n        return 2\n    return 3', code: 'print(size({=a}) + size({=b}))' },
    shared: { top: 'def fix(xs):\n    xs[0] = {=k}', code: 'nums = [{=a}, {=b}]\nfix(nums)\nprint(nums[0] + nums[1])' },
    end: { top: 'def up_to(n):\n    if n == 0:\n        return 1\n    return n + up_to(n - 1)', code: 'print(up_to({=n}))', line: 3, fix: '        return 0', why: 'The last call adds a 1 that belongs to nobody. The sum of no numbers is 0.' },
    'same-name': { top: 'def twice(x):\n    return x * 2', code: 'x = {=x}\nprint(twice({=a}) + x)' },
    counters: { top: 'def make():\n    count = 0\n    def step():\n        nonlocal count\n        count += {=k}\n        return count\n    return step', code: 'a = make()\nb = make()\na()\na()\nprint(a(), b())' },
  },
}
export default pack
