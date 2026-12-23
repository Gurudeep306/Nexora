import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  account: prog`
import sys

class Account:
    def __init__(self):
        self.balance = 0

    def deposit(self, n):
        self.balance += n

    def withdraw(self, n):
        if n > self.balance:
            return False
        self.balance -= n
        return True

acc = Account()
for line in sys.stdin:
    what, n = line.split()
    if what == "in":
        acc.deposit(int(n))
    else:
        print("ok" if acc.withdraw(int(n)) else "no")
print(acc.balance)
`,
  tickets: prog`
class Ticket:
    made = 0

    def __init__(self, name):
        self.name = name
        Ticket.made += 1
        self.number = Ticket.made

for name in input().split():
    t = Ticket(name)
    print(t.number, t.name)
print("made:", Ticket.made)
`,
  clock: prog`
class Time:
    def __init__(self, h, m):
        self.h = h
        self.m = m

    @classmethod
    def from_text(cls, text):
        h, m = text.split(":")
        return cls(int(h), int(m))

    def plus(self, minutes):
        total = (self.h * 60 + self.m + minutes) % 1440
        return Time(total // 60, total % 60)

    def text(self):
        return f"{self.h}:{self.m:02d}"

start, minutes = input().split()
t = Time.from_text(start)
later = t.plus(int(minutes))
print(t.text(), later.text())
`,
  lock: prog`
class Lock:
    def __init__(self, pin):
        self._pin = pin
        self._wrong = 0

    def try_pin(self, p):
        if self._wrong >= 3:
            return "blocked"
        if p == self._pin:
            self._wrong = 0
            return "open"
        self._wrong += 1
        return "wrong"

lock = Lock(input())
for p in input().split():
    print(lock.try_pin(p))
`,
}
export default solutions
