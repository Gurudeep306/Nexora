import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  knob: prog`
def clamp(x, low, high):
    if x < low:
        return low
    if x > high:
        return high
    return x


# This part reads x, low and high.
x, low, high = map(int, input().split())

print(clamp(x, low, high))
`,
  milestones: prog`
def distance(x, y):
    if x > y:
        return x - y
    return y - x


# This part reads a, b and c.
a, b, c = map(int, input().split())

print(distance(a, b) + distance(b, c))
`,
  primes: prog`
def is_prime(k):
    if k < 2:
        return False
    for d in range(2, k):
        if k % d == 0:
            return False
    return True


# This part reads n.
n = int(input())

count = 0
for k in range(1, n + 1):
    if is_prime(k):
        count += 1
print(count)
`,
  'day-number': prog`
def is_leap(year):
    return (year % 4 == 0 and year % 100 != 0) or year % 400 == 0


def days_in(month, year):
    if month == 2:
        if is_leap(year):
            return 29
        return 28
    if month == 4 or month == 6 or month == 9 or month == 11:
        return 30
    return 31


# This part reads day, month and year.
day, month, year = map(int, input().split())

total = day
for m in range(1, month):
    total += days_in(m, year)
print(total)
`,
}
export default solutions
