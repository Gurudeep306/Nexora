import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  undo: prog`
import sys

class Account:
    def __init__(self, balance):
        self.balance = balance

    def add(self, n):
        if self.balance + n < 0:
            raise ValueError("too little money")
        self.balance += n

class Transaction:
    def __init__(self, account):
        self.account = account

    def __enter__(self):
        self.old = self.account.balance
        return self

    def __exit__(self, kind, error, trace):
        if kind is not None:
            self.account.balance = self.old

acc = Account(int(input()))
for line in sys.stdin:
    try:
        with Transaction(acc):
            for n in line.split():
                acc.add(int(n))
        print("ok", acc.balance)
    except ValueError:
        print("undone", acc.balance)
`,
  report: prog`
import sys

class Step:
    def __init__(self, name):
        self.name = name

    def __enter__(self):
        return self

    def __exit__(self, kind, error, trace):
        if kind is None:
            print(f"{self.name}: ok")
        else:
            print(f"{self.name}: failed ({kind.__name__})")
        return kind in (ValueError, ZeroDivisionError)

try:
    for i, line in enumerate(sys.stdin, 1):
        with Step(f"line {i}"):
            parts = line.split()
            print(int(parts[0]) / int(parts[1]))
    print("done")
except IndexError:
    print("stopped")
`,
  indent: prog`
from contextlib import contextmanager

depth = 0

def say(text):
    print("  " * depth + text)

@contextmanager
def section(name):
    global depth
    say(name)
    depth += 1
    try:
        yield
    finally:
        depth -= 1

word = input()
with section("trip"):
    try:
        with section("pack"):
            say("shirt")
            if word == "bad":
                raise ValueError
            say(word)
        say("bus")
    except ValueError:
        say("oh no")
say("home")
`,
}
export default solutions
