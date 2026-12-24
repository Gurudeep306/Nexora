import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  exporters: prog`
import sys

class Csv:
    def write(self, rows):
        for row in rows:
            print(",".join(row))

class Lines:
    def write(self, rows):
        for name, mark in rows:
            print(f"{name}: {mark}")

writers = {"csv": Csv(), "lines": Lines()}
writer = writers[input()]
writer.write([line.split() for line in sys.stdin])
`,
  payments: prog`
import sys
from abc import ABC, abstractmethod

class Payment(ABC):
    @abstractmethod
    def fee(self, n): ...

    def total(self, n):
        return n + self.fee(n)

class Cash(Payment):
    def fee(self, n):
        return 0

class Card(Payment):
    def fee(self, n):
        return max(1, n * 2 // 100)

kinds = {"cash": Cash(), "card": Card()}
for line in sys.stdin:
    kind, n = line.split()
    print(kinds[kind].total(int(n)))
`,
  discounts: prog`
import sys
from typing import Protocol

class Discount(Protocol):
    def apply(self, price: int) -> int: ...

class Percent:
    def __init__(self, p: int):
        self.p = p

    def apply(self, price: int) -> int:
        return price - price * self.p // 100

class Minus:
    def __init__(self, r: int):
        self.r = r

    def apply(self, price: int) -> int:
        return max(0, price - self.r)

kinds = {"percent": Percent, "minus": Minus}
price = int(input())
for line in sys.stdin:
    kind, n = line.split()
    d: Discount = kinds[kind](int(n))
    price = d.apply(price)
print(price)
`,
}
export default solutions
