import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  register: prog`
commands = {}

def command(f):
    commands[f.__name__] = f
    return f

@command
def hello():
    print("namaste")

@command
def bye():
    print("see you")

for name in input().split():
    f = commands.get(name)
    if f:
        f()
    else:
        print("unknown")
hello()
`,
  cache: prog`
from functools import wraps

def remember(f):
    seen = {}

    @wraps(f)
    def wrapper(*args):
        if args not in seen:
            seen[args] = f(*args)
        return seen[args]
    return wrapper

calls = 0

@remember
def square(n):
    global calls
    calls += 1
    return n * n

print(*[square(int(x)) for x in input().split()])
print("calls:", calls)
`,
  retry: prog`
from functools import wraps

def retry(times):
    def deco(f):
        @wraps(f)
        def wrapper(*args, **kwargs):
            for i in range(times):
                try:
                    return f(*args, **kwargs)
                except ValueError:
                    if i == times - 1:
                        raise
        return wrapper
    return deco

times = int(input())
results = iter(input().split())
try_nr = 0

@retry(times)
def fetch():
    global try_nr
    try_nr += 1
    print("try", try_nr)
    x = int(next(results))
    if x == 0:
        raise ValueError("no answer")
    return x

try:
    print("got", fetch())
except ValueError:
    print("gave up")
`,
  limit: prog`
from functools import wraps

def limit(n):
    def deco(f):
        @wraps(f)
        def wrapper():
            if wrapper.calls >= n:
                return "limit"
            wrapper.calls += 1
            return f()
        wrapper.calls = 0
        return wrapper
    return deco

@limit(2)
def a():
    return "a"

@limit(1)
def b():
    return "b"

for name in input().split():
    print({"a": a, "b": b}[name]())
`,
}
export default solutions
