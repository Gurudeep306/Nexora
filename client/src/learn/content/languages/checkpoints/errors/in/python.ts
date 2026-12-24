import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'python',
  starter: prog`
month, count = input().split()
good = 0
for number in range(1, int(count) + 1):
    name, text = input().split()
print("Good lines:", good)
`,
  idioms: {
    read: 'Name the error: `except ValueError`. A bare `except` would hide your own mistakes too.',
    check: '`raise ValueError("…")` fails with a reason. `except ValueError as reason` has it.',
    save: '`with` closes the file by itself, also after an error.',
    find: 'Just try to open it. `FileNotFoundError` says that it is not there.',
    second: '`sorted(set(marks))[-2]` would do it too. Finding a mistake is another skill.',
    warmest: 'Keep the good readings in a list. An empty list counts as false.',
  },
  tasks: {
    second: { starter: prog`
marks = [int(w) for w in input().split()]

best = 0
second = 0
for mark in marks:
    if mark > best:
        best = mark
    elif mark > second:
        second = mark
print(second)
` },
    warmest: { starter: prog`
import sys

with open("room.txt", "w") as f:
    f.write(sys.stdin.read())

with open("room.txt") as f:
    for line in f:
        print(line.strip())
` },
  },
  questions: {
    way: { top: 'def work(n):\n    print(1, end=" ")\n    if n < 0:\n        raise ValueError("below 0")\n    print(2, end=" ")', code: 'try:\n    work({=n})\nexcept ValueError:\n    print(3, end=" ")\nprint(4)' },
    modes: { code: 'with open("list.txt", "w") as f:\n    f.write("{=a}\\n")\nwith open("list.txt", "w") as f:\n    f.write("{=b}\\n")\nwith open("list.txt", "a") as f:\n    f.write("{=c}\\n")\nprint(open("list.txt").read())' },
    trace: { code: 'xs = [{=a}, {=b}, {=c}, {=d}]\nbest = xs[0]\nfor x in xs:\n    if x > best:\n        best = x\n    print(best, end=" ")' },
    menu: { top: 'menu = {"tea": 20, "milk": 30}\n\ndef total(items):\n    result = 0\n    for item in items:\n        result += menu[item]\n    return result', code: 'try:\n    print(total(["tea", "{=x}", "milk"]))\nexcept KeyError:\n    print("no bill")' },
    warmer: { code: 'xs = [{=a}, {=b}, {=c}, {=d}]\nwarmer = 0\nfor i in range(1, len(xs)):\n    if xs[i] > xs[0]:\n        warmer += 1\nprint(warmer)', line: 4, fix: '    if xs[i] > xs[i - 1]:', why: 'Every day is compared with the first one. The day before it is at place `i - 1`.' },
    blank: { code: 'with open("list.txt", "w") as f:\n    f.write("{=text}")\n\nnumber = 0\nfor line in open("list.txt"):\n    number += 1\n    if line.strip() == "":\n        continue\n    print(number, end=" ")' },
    refuse: { top: 'balance = {=b}\n\ndef take(n):\n    global balance\n    if n > balance:\n        raise ValueError("refused")\n    balance -= n', code: 'try:\n    take(-5)\nexcept ValueError as e:\n    print(e, end=" ")\nprint(balance)', line: 5, fix: '    if n <= 0 or n > balance:', why: '−5 is not more than the balance, so it gets through. Taking −5 away even adds 5.' },
    missing: { code: 'with open("best.txt", "w") as f:\n    f.write("70")\n\ntry:\n    best = int(open("{=f}").read())\nexcept FileNotFoundError:\n    best = 5\nprint(best)' },
    hidden: { top: 'def to_number(word):\n    try:\n        return int(word)\n    except ValueError:\n        return 0', code: 'words = ["{=a}", "x", "{=b}"]\ntotal = 0\nfor word in words:\n    total += to_number(word)\nprint(total // len(words))' },
  },
}
export default pack
