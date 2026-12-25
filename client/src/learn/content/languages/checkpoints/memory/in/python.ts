import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'python',
  starter: prog`
count = int(input())
for _ in range(count):
    name, kilos = input().split()

print("Total: 0 kg")
print("Parcels:")
`,
  idioms: {
    load: '`@dataclass` writes the making and the printing for you. `print("Parcels:", *names)` puts the spaces in.',
    heaviest: '`max(parcels, key=lambda p: p.kilos)` does it in one line, and takes the first of equals.',
    scans: 'A misspelt name of an `Enum` is an error at once. A misspelt text is not.',
    tomorrow: '`[Parcel(p.name, p.kilos) for p in parcels if …]` builds it in one line.',
    rises: '`zip(days, days[1:])` gives each day together with the next one.',
    credit: 'A dictionary from name to amount is shorter here, and it keeps the order too.',
  },
  tasks: {
    rises: { starter: prog`
days = [int(w) for w in input().split()]

print(*days)
` },
    credit: { starter: prog`
count = int(input())
for _ in range(count):
    name, amount = input().split()
    print(name, int(amount))
` },
  },
  questions: {
    names: { code: 'a = [{=p}, {=q}]\nb = a\nc = a.copy()\nb[1] = {=k}\nc[0] = 50\nprint(a[0] + a[1])' },
    turn: { top: '@dataclass\nclass Room:\n    w: int\n    h: int\n\ndef turn(r):\n    return Room(r.h, r.w)', code: 'r = Room({=w}, {=h})\nprint(turn(r).w, r.w)' },
    order: { top: 'def count(n):\n    if n == 0:\n        return\n    count(n - 1)\n    print(n, end=" ")', code: 'count({=n})' },
    bigger: { top: '@dataclass\nclass Room:\n    w: int\n    h: int\n\ndef bigger(a, b):\n    if b.w * b.h > a.w * a.w:\n        return b\n    return a', code: 'r = bigger(Room({=aw}, {=ah}), Room({=bw}, {=bh}))\nprint(r.w, r.h)', line: 7, fix: '    if b.w * b.h > a.w * a.h:', why: 'For the second room it takes width times height, for the first width times width.' },
    kept: { code: 'kept = []\nfor i in range(1, {=n} + 1):\n    kept.append(i)\n    if len(kept) > {=k}:\n        kept.pop(0)\nprint(*kept)' },
    light: { top: 'class Light(Enum):\n    RED = 1\n    GREEN = 2\n    YELLOW = 3\n\ndef seconds(light):\n    if light == Light.RED:\n        return {=r}\n    if light == Light.GREEN:\n        return {=g}\n    return {=y}', code: 'total = 0\nfor light in [Light.RED, Light.YELLOW, Light.RED]:\n    total += seconds(light)\nprint(total)' },
    untouched: { code: 'a = [{=p}, 1]\nb = a\nb[0] = 99\nprint(a[0])', line: 2, fix: 'b = a.copy()', why: '`b = a` gives the same list a second name. A copy needs `a.copy()`.' },
    good: { top: '@dataclass\nclass Student:\n    name: str\n    mark: int', code: 'students = [Student("Asha", 80), Student("Ravi", 74), Student("Meena", 91)]\nfor s in students:\n    if s.mark > {=m}:\n        print(s.name, end=" ")' },
    blocks: { top: 'def make(n):\n    return [n, n]', code: 's = make({=a})\nt = make({=a})\ns[0] = {=k}\nprint(s[0] + t[0])' },
    again: { top: '@dataclass\nclass Student:\n    name: str\n    mark: int', code: 's = Student("Asha", {=m})\nt = s\nt.mark = {=k}\nprint(s.mark)' },
  },
}
export default pack
