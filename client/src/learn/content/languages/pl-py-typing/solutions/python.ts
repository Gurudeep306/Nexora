import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  checker: prog`
import json

def repeat(n: int, text: str):
    return text * n

def check(f, *args):
    fine = True
    for (name, wanted), x in zip(f.__annotations__.items(), args):
        if not isinstance(x, wanted):
            print(f"{name}: expected {wanted.__name__}, got {type(x).__name__}")
            fine = False
    if fine:
        print("ok")

check(repeat, *[json.loads(p) for p in input().split()])
`,
  longest: prog`
def longest(words: list[str], limit: int) -> str | None:
    fits = [w for w in words if len(w) <= limit]
    return max(fits, key=len, default=None)

limit = int(input())
word = longest(input().split(), limit)
if word is None:
    print("none fits")
else:
    print(word, len(word))
`,
  group: prog`
from collections.abc import Callable, Iterable
from typing import TypeVar

T = TypeVar("T")
K = TypeVar("K")

def group(xs: Iterable[T], key: Callable[[T], K]) -> dict[K, list[T]]:
    groups: dict[K, list[T]] = {}
    for x in xs:
        groups.setdefault(key(x), []).append(x)
    return groups

print(group(input().split(), lambda w: w[0]))
print(group(map(int, input().split()), lambda n: n % 2))
`,
}
export default solutions
