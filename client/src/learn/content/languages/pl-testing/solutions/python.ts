import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  changed: prog`
numbers = [int(w) for w in input().split()]

changed = 0
for i in range(0, len(numbers), 2):
    if numbers[i] != numbers[i + 1]:
        changed += 1
print("safe" if changed == 0 else f"{changed} changed")
`,
  differ: prog`
def slow(n):
    digits = 1
    while n >= 10:
        n //= 10
        digits += 1
    return digits

def quick(n):
    if n < 10: return 1
    if n < 100: return 2
    if n <= 1000: return 3
    return 4

top = int(input())
answer = "same"
for n in range(top + 1):
    if slow(n) != quick(n):
        answer = n
        break
print(answer)
`,
  ago: prog`
def ago(minutes):
    if minutes == 0:
        return "just now"
    if minutes < 60:
        number, unit = minutes, "minute"
    else:
        number, unit = minutes // 60, "hour"
    ending = "" if number == 1 else "s"
    return f"{number} {unit}{ending} ago"

for word in input().split():
    print(ago(int(word)))
`,
  carts: prog`
total = 0
for word in input().split():
    if word == "new":
        total = 0
    elif word == "end":
        print(total)
    else:
        total += int(word)
`,
  report: prog`
words = input().split()

passed = 0
tests = 0
for i in range(0, len(words), 3):
    name, got, want = words[i:i + 3]
    tests += 1
    if got == want:
        passed += 1
        print("ok", name)
    else:
        print(f"FAIL {name}: {got}, not {want}")
print(f"{passed} of {tests} passed")
`,
}
export default solutions
