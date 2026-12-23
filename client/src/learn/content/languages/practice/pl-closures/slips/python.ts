import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/python'

const slips: PackSlips = {
  'two-ways': {
    same: swap(s['two-ways'], ['n * n', 'n * 2']),
    plain: swap(s['two-ways'], ['f(x)', 'x']),
  },
  'two-counters': {
    shared: swap(s['two-counters'], ['two()', 'one()'], ['two = make_counter()\n', '']),
    fresh: prog`
def make_counter():
    last = 0
    def draw():
        nonlocal last
        last += 1
        return last
    return draw


# This part reads people.
people = [int(word) for word in input().split()]

for person in people:
    draw = make_counter()
    print(draw())
`,
  },
  'first-above': {
    last: swap(s['first-above'], ['    for x in xs:\n        if test(x):\n            print(x)\n            return\n    print("none")', '    found = "none"\n    for x in xs:\n        if test(x):\n            found = x\n    print(found)']),
    equal: swap(s['first-above'], ['x > limit', 'x >= limit']),
  },
  recipe: {
    fresh: swap(s.recipe, ['x = f(x)', 'result = f(x)'], ['print(x)', 'print(result)']),
    backwards: swap(s.recipe, ['in recipe', 'in reversed(recipe)']),
  },
}
export default slips
