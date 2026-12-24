import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Duck typing, ABC and Protocol. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'python',
  animations: {
    'pl-py-pro-duck': prog`
# no common parent   @start
kinds = [{=a}]

for kind in kinds:
    x = kind()           # @ask
    print(x.speak())     # @yes,no

# the method is enough   @after
`,
    'pl-py-pro-abc': prog`
class Payment(ABC):
    @abstractmethod
    def pay(self, n): ...  # @start
    @abstractmethod
    def refund(self, n): ... # @start
    def receipt(self): ...

class Upi(Payment):      # @check
    # it writes: {=m}
    ...

u = Upi()                # @refuse,make
# checked when it is made   @after
`,
    'pl-py-pro-proto': prog`
class Closes(Protocol):  # @start
    def close(self) -> None: ...

class Door:              # @check
    def close(self) -> {=r}: ...

def shut(x: Closes):
    x.close()

shut(File())             # @check
shut(Door())
shut(Song())
# found by mypy   @after
`,
  },
  syntax: {
    duck: [
      'def make_noise(x):\n    ',
      ['x.speak()', 'works for anything that has speak'],
      '\n\n',
      ['hasattr(x, "speak")', 'is there something with this name?'],
      '\n',
      ['callable(x.speak)', 'and can it be called?'],
    ],
    abc: [
      'from abc import ABC, abstractmethod\n\nclass Shape(',
      ['ABC', 'switches the check on'],
      '):\n    ',
      ['@abstractmethod', 'every child must write this one'],
      '\n    def area(self): ',
      ['...', 'no body needed'],
      '\n\n    def show(self):\n        ',
      ['print(self.area())', 'a finished method may use it already'],
    ],
    proto: [
      'from typing import Protocol\n\nclass Speaks(',
      ['Protocol', 'a description, not a parent'],
      '):\n    def speak(self) -> str: ...\n\ndef talk(',
      ['x: Speaks', 'anything with such a speak'],
      ') -> None:\n    print(x.speak())\n\n',
      ['class Dog:', 'fits, without saying so'],
      '\n    def speak(self) -> str: return "woof"',
    ],
  },
  bridge: {},
  labs: {
    'fake-file': {
      code: prog`
class Ear:
    def __init__(self):
        self.heard = []

    def write(self, text):
        self.heard.append(text)

ear = Ear()
print("hi", file=ear)
print(len(ear.heard))
`,
      out: '2\n',
    },
    free: {
      code: prog`
from collections.abc import Sequence

class Bag(Sequence):
    def __init__(self, *items):
        self.items = items

    def __getitem__(self, i):
        return self.items[i]

    def __len__(self):
        return len(self.items)

b = Bag("tea", "bun", "tea")
print(b.count("tea"))
`,
      out: '2\n',
    },
    'no-parent': {
      code: prog`
from typing import (
    Protocol, runtime_checkable)

@runtime_checkable
class Speaks(Protocol):
    def speak(self) -> str: ...

class Dog:
    def speak(self) -> str:
        return "woof"

print(isinstance(Dog(), Speaks),
      isinstance(5, Speaks))
`,
      out: 'True False\n',
    },
  },
  breaks: {
    'too-strict': {
      code: prog`
def total(nums):
    if type(nums) is not list:
        return 0
    return sum(nums)

print(total((1, 2, 3)))
`,
      line: 2,
      kind: 'wrong',
      shows: '0\n',
      why: 'sum works with every kind of collection. The test shuts out a tuple for no reason, and hides it behind a 0.',
      fix: prog`
def total(nums):
    return sum(nums)

print(total((1, 2, 3)))
`,
      out: '6\n',
    },
    typo: {
      code: prog`
from abc import ABC, abstractmethod

class Shape(ABC):
    @abstractmethod
    def area(self): ...

class Circle(Shape):
    def aera(self):
        return 12

print(Circle().area())
`,
      line: 8,
      kind: 'compile',
      shows: "Traceback (most recent call last):\n  File \"main.py\", line 11, in <module>\n    print(Circle().area())\n          ~~~~~~^^\nTypeError: Can't instantiate abstract class Circle without an implementation for abstract method 'area'",
      match: "without an implementation for abstract method 'area'",
      why: 'The method is misspelled, so area is still missing. The abstract class says so as soon as an object is made.',
      fix: prog`
from abc import ABC, abstractmethod

class Shape(ABC):
    @abstractmethod
    def area(self): ...

class Circle(Shape):
    def area(self):
        return 12

print(Circle().area())
`,
      out: '12\n',
    },
    'plain-isinstance': {
      code: prog`
from typing import Protocol

class Closes(Protocol):
    def close(self) -> None: ...

class Door:
    def close(self) -> None:
        pass

d = Door()
print(isinstance(d, Closes))
`,
      line: [3, 11],
      kind: 'compile',
      shows: 'Traceback (most recent call last):\n  File "main.py", line 11, in <module>\n    print(isinstance(d, Closes))\n          ~~~~~~~~~~^^^^^^^^^^^\n  …\nTypeError: Instance and class checks can only be used with @runtime_checkable protocols',
      match: 'Instance and class checks can only be used with @runtime_checkable protocols',
      why: 'A Protocol is meant for the type checker. If the running program should ask it, too, it needs @runtime_checkable.',
      fix: prog`
from typing import (
    Protocol, runtime_checkable)

@runtime_checkable
class Closes(Protocol):
    def close(self) -> None: ...

class Door:
    def close(self) -> None:
        pass

d = Door()
print(isinstance(d, Closes))
`,
      out: 'True\n',
    },
  },
  arrange: {
    loud: {
      before: 'import sys\n',
      lines: ['class Loud:', '    def {{write|print}}(self, text):', '        sys.stdout.write(text.{{upper()|title()}})'],
      after: '\nprint("good day", file=Loud())',
      out: 'GOOD DAY\n',
    },
    animal: {
      before: 'from abc import ABC, abstractmethod\n',
      lines: ['class Pet({{ABC|abc}}):', '    @{{abstractmethod|property}}', '    def sound(self): ...', 'class Dog({{Pet|ABC}}):', '    def sound(self):', '        return "Woof"'],
      after: '\nd = Dog()\nprint(d.sound(), isinstance(d, Pet))\ntry:\n    Pet()\nexcept TypeError:\n    print("no plain Pet")',
      out: 'Woof True\nno plain Pet\n',
    },
  },
  makes: {
    exporters: {
      starter: 'import sys\n\nclass Csv:\n    def write(self, rows):\n        pass  # your code here\n\nclass Lines:\n    def write(self, rows):\n        pass  # your code here\n\nwriters = {"csv": Csv(), "lines": Lines()}\nwriter = writers[input()]\nwriter.write([line.split() for line in sys.stdin])\n',
      idiom: 'If a class has only one method and no data, a plain function in the dict does the same.',
    },
    payments: {
      starter: 'import sys\nfrom abc import ABC, abstractmethod\n\nclass Payment(ABC):\n    @abstractmethod\n    def fee(self, n): ...\n\n    def total(self, n):\n        return n + self.fee(n)\n\nclass Cash(Payment):\n    def fee(self, n):\n        return 0\n\nclass Card(Payment):\n    def fee(self, n):\n        return 0  # your code here\n\nkinds = {"cash": Cash(), "card": Card()}\nfor line in sys.stdin:\n    kind, n = line.split()\n    print(kinds[kind].total(int(n)))\n',
      idiom: 'The parent has the plan, and the children fill in one step. It is called the template method.',
    },
    discounts: {
      starter: 'import sys\nfrom typing import Protocol\n\nclass Discount(Protocol):\n    def apply(self, price: int) -> int: ...\n\nclass Percent:\n    def __init__(self, p: int):\n        self.p = p\n\n    def apply(self, price: int) -> int:\n        return price  # your code here\n\nclass Minus:\n    def __init__(self, r: int):\n        self.r = r\n\n    def apply(self, price: int) -> int:\n        return price  # your code here\n\nkinds = {"percent": Percent, "minus": Minus}\nprice = int(input())\nfor line in sys.stdin:\n    kind, n = line.split()\n    d: Discount = kinds[kind](int(n))\n    price = d.apply(price)\nprint(price)\n',
      idiom: 'A new kind of discount needs one class and one entry in the dict. The loop stays.',
    },
  },
}
export default pack
