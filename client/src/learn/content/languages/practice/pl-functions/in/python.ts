import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'python',
  tasks: {
    knob: {
      starter: prog`
def clamp(x, low, high):
    return x   # not always


# This part reads x, low and high.
x, low, high = map(int, input().split())

print(clamp(x, low, high))
`,
      idiom: 'Often written `max(low, min(x, high))`. Read it from the inside out.',
    },
    milestones: {
      starter: prog`
def distance(x, y):
    return 0   # your code here


# This part reads a, b and c.
a, b, c = map(int, input().split())

print(distance(a, b))
`,
      idiom: '`abs(a - b)` does the same.',
    },
    primes: {
      starter: prog`
def is_prime(k):
    return True   # your code here


# This part reads n.
n = int(input())

# your code here
print(n)
`,
      idiom: 'It is enough to try while `d * d <= k`. For a million that is 1,000 steps, not a million.',
    },
    'day-number': {
      starter: prog`
def days_in(month, year):
    return 30   # your code here


# This part reads day, month and year.
day, month, year = map(int, input().split())

# your code here
print(day + days_in(month, year))
`,
      idiom: 'Python knows it already: `date(2024, 3, 1).timetuple().tm_yday`.',
    },
  },
}
export default pack
