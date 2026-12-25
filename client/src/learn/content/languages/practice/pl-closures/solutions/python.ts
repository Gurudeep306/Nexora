import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'two-ways': prog`
def show_all(xs, f):
    for x in xs:
        print(f(x))


# This part reads xs.
xs = [int(word) for word in input().split()]

show_all(xs, lambda n: n * 2)
show_all(xs, lambda n: n * n)
`,
  'two-counters': prog`
def make_counter():
    last = 0
    def draw():
        nonlocal last
        last += 1
        return last
    return draw


# This part reads people.
people = [int(word) for word in input().split()]

one = make_counter()
two = make_counter()
for person in people:
    if person == 1:
        print(one())
    else:
        print(two())
`,
  'first-above': prog`
def find_first(xs, test):
    for x in xs:
        if test(x):
            print(x)
            return
    print("none")


# This part reads limit and xs.
limit = int(input())
xs = [int(word) for word in input().split()]

find_first(xs, lambda x: x > limit)
`,
  recipe: prog`
# This part reads x and steps.
x = int(input())
steps = [int(word) for word in input().split()]

recipe = []
for step in steps:
    if step == 1:
        recipe.append(lambda n: n + 3)
    elif step == 2:
        recipe.append(lambda n: n * 2)
    else:
        recipe.append(lambda n: n * n)
for f in recipe:
    x = f(x)
print(x)
`,
}
export default solutions
