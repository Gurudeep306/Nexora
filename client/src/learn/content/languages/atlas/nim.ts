import type { AtlasLanguage } from '@/pages/learn-ink/languages/atlas'

const nim: AtlasLanguage = {
  ready: true,
  version: 'Nim 2.2',
  line: 'Reads like Python, compiles to C, and runs about as fast.',
  about: {
    why: 'Andreas Rumpf wanted a small language that compiles to C, with macros: code that writes code. The first version came in 2008.',
    use: 'Command-line tools, games, and Nimbus, a program that helps run the Ethereum network.',
    not: 'Teams that need many ready libraries and people who know the language: Python, Go and Rust have far more of both.',
  },
  docs: [
    { label: 'Nim manual', href: 'https://nim-lang.org/docs/manual.html' },
    { label: `Nim's standard library`, href: 'https://nim-lang.org/docs/lib.html' },
    { label: 'Nim style guide', href: 'https://nim-lang.org/docs/nep1.html' },
    { label: 'Where Nim came from', href: 'https://nim-lang.org/araq/v1.html' },
  ],
  stops: {
    'pl-arrays': {
      note: '`@[…]` is a `seq`, which can grow. `[…]` is an array of a fixed size. `^1` is the last one.',
      code: `var nums = @[3, 1, 4]
nums.add 5
echo nums
echo nums[0], " ", nums[^1]
echo nums.len
echo nums[1..2]
echo nums.pop
echo 4 in nums

let fixed = [1, 2, 3]
echo fixed.len`,
      out: `@[3, 1, 4, 5]
3 5
4
@[1, 4]
5
true
3`,
    },
    'pl-grids': {
      note: 'An array of arrays is one block. For a size known only later, make a `seq` of `seq`s.',
      code: `import std/sequtils

var grid: array[2, array[3, int]]
grid[0][1] = 5
for row in grid:
  echo row
echo sizeof(grid) div sizeof(int)

var rows = newSeqWith(2, newSeq[int](4))
rows[1][3] = 7
echo rows`,
      out: `[0, 5, 0]
[0, 0, 0]
6
@[@[0, 0, 0, 0], @[0, 0, 0, 7]]`,
    },
    'pl-strings': {
      note: 'A string can change in place. `&` joins two and gives a new one; `add` grows this one.',
      code: `import std/strutils

var s = "red,green,blue"
echo s.split(',')
echo s[4..8]
echo s.toUpperAscii
echo s.replace("red", "pink")
echo "blue" in s
echo ["a", "b"].join("-")
s.add ",white"
s[0] = 'R'
echo s`,
      out: `@["red", "green", "blue"]
green
RED,GREEN,BLUE
pink,green,blue
true
a-b
Red,green,blue,white`,
    },
    'pl-maps-sets': {
      note: 'A `CountTable` counts by itself. A plain `set` is for small things like characters.',
      code: `import std/[sets, tables]

var counts = initCountTable[string]()
for w in ["tea", "milk", "tea"]:
  counts.inc w
echo counts["tea"], " ", counts["sugar"]

var prices = {"tea": 10, "bus": 25}.toTable
prices["milk"] = 30
echo prices.getOrDefault("sugar", 0)
echo "tea" in prices, " ", prices.len

echo toHashSet([1, 2, 2, 3]).len
echo 'e' in {'a', 'e', 'i', 'o', 'u'}`,
      out: `2 0
0
true 3
3
true`,
    },
    'pl-iteration': {
      note: '`mapIt` and `filterIt` give each item the name `it`.',
      code: `import std/[math, sequtils]

let nums = @[1, 2, 3, 4]
echo nums.filterIt(it mod 2 == 0).mapIt(it * it).sum
echo nums.foldl(a * b)

for i, item in ["a", "b"]:
  echo i, " ", item

iterator evens(limit: int): int =
  var n = 0
  while n <= limit:
    yield n
    n += 2
echo toSeq(evens(6))`,
      out: `20
24
0 a
1 b
@[0, 2, 4, 6]`,
    },
    'pl-conditions': {
      note: 'Words, not signs: `and`, `or`, `not`. Only a real `bool` is a condition.',
      code: `let age = 16
echo age >= 13 and age <= 19
echo age in 13..19
echo age != 18
echo not (age == 16)

let name = ""
if name.len == 0:
  echo "nobody"
echo @[1, 2] == @[1, 2]`,
      out: `true
true
true
false
nobody
true`,
    },
    'pl-if': {
      note: '`if` and `case` can give back a value. A `case` has to cover everything, or the compiler refuses.',
      code: `let marks = 72
let result = if marks >= 40: "pass" else: "fail"
echo result

let grade = case marks
  of 90..100: "A"
  of 60..89: "B"
  else: "C"
echo grade

if marks > 90:
  echo "great"
elif marks > 60:
  echo "good"`,
      out: `pass
B
good`,
    },
    'pl-loops': {
      note: '`1..3` includes the 3, `1..<3` stops before it.',
      code: `for i in 1..3:
  echo i

for n in 1..<6:
  if n == 2: continue
  if n == 4: break
  echo "n = ", n

var n = 20
while n > 3:
  n = n div 2
echo n`,
      out: `1
2
3
n = 1
n = 3
2`,
    },
    'pl-patterns': {
      note: '`repeat` repeats text. To stay on the line, write to `stdout`.',
      code: `import std/strutils

for row in 1..4:
  echo "*".repeat(row)

for row in 1..3:
  for col in 1..row:
    stdout.write col, " "
  echo ""`,
      out: `*
**
***
****
1 
1 2 
1 2 3 `,
    },
    'pl-debugging': {
      note: 'The numbers are line and column. `got` is what you gave, `but expected` what it should be.',
      code: `proc total(prices: seq[int]): int =
  for p in prices:
    result += p

echo total(@[10, 20])
let wrong: int = "20"
echo wrong`,
      err: `main.nim(6, 18) Error: type mismatch: got 'string' for '"20"' but expected 'int'
`,
    },
    'pl-errors': {
      note: '`try`, `except`, `finally`, as in Python. `getCurrentExceptionMsg()` gives the message too.',
      code: `import std/strutils

proc readAge(text: string): int =
  if text.startsWith("-"):
    raise newException(ValueError, "below zero: " & text)
  parseInt(text)

for text in ["20", "abc", "-3"]:
  try:
    echo readAge(text)
  except ValueError as e:
    echo "Problem: ", e.msg
  finally:
    echo "checked ", text`,
      out: `20
checked 20
Problem: invalid integer: abc
checked abc
Problem: below zero: -3
checked -3`,
    },
    'pl-files': {
      note: '`defer` runs its lines at the end of the block, also after an error: a good place to close a file.',
      code: `import std/[os, strutils]

proc writeNotes() =
  let file = open("notes.txt", fmWrite)
  defer: file.close()
  file.writeLine "first line"
  file.writeLine "second line"

writeNotes()
for line in lines("notes.txt"):
  echo line.toUpperAscii

removeFile("notes.txt")
echo fileExists("notes.txt")`,
      out: `FIRST LINE
SECOND LINE
false`,
    },
    'pl-functions': {
      note: '`4.area(3)` is the same call as `area(4, 3)`. A `func` promises to change nothing outside it.',
      code: `proc area(width: int, height = 1): int =
  width * height

func minMax(nums: openArray[int]): (int, int) =
  (min(nums), max(nums))

proc greet(name: string, mark = "!") =
  echo "Hello, ", name, mark

echo area(3, 4)
echo area(3)
echo 4.area(3)
greet("Asha", mark = "?")
let (low, high) = minMax([4, 9, 2])
echo low, " to ", high`,
      out: `12
3
12
Hello, Asha?
2 to 9`,
    },
    'pl-scope': {
      note: 'Each indented block has names of its own. A new `var` there hides the outer one.',
      code: `var total = 10

proc change() =
  var total = 99
  total += 1
  echo total

proc add(n: int) =
  total += n

change()
echo total
add(5)
echo total

block:
  let total = "text"
  echo total`,
      out: `100
10
15
text`,
    },
    'pl-passing': {
      note: `An argument can't be changed inside, unless it says \`var\`. Then it is your own variable.`,
      code: `proc addItem(list: var seq[int]) =
  list.add 4

proc longer(list: seq[int]): seq[int] =
  result = list
  result.add 5

var numbers = @[1, 2, 3]
addItem(numbers)
echo numbers
echo longer(numbers)
echo numbers`,
      out: `@[1, 2, 3, 4]
@[1, 2, 3, 4, 5]
@[1, 2, 3, 4]`,
    },
    'pl-recursion': {
      note: 'Every `proc` has a ready variable called `result`. An `int` holds 20!, but not 21!.',
      code: `proc factorial(n: int): int =
  if n <= 1:
    1
  else:
    n * factorial(n - 1)

proc sum(list: seq[int]): int =
  if list.len > 0:
    result = list[0] + sum(list[1..^1])

echo factorial(5)
echo factorial(20)
echo sum(@[1, 2, 3, 4])`,
      out: `120
2432902008176640000
10`,
    },
    'pl-closures': {
      note: 'A `proc` without a name is a value, and it keeps the variables around it. `=>` is the short form.',
      code: `import std/[sequtils, sugar]

proc counter(): proc(): int =
  var count = 0
  result = proc(): int =
    inc count
    count

let tick = counter()
discard tick()
discard tick()
echo tick()

echo @[1, 2, 3].map(n => n * 2)`,
      out: `3
@[2, 4, 6]`,
    },
    'pl-memory': {
      note: '`b = a` copies a whole `seq`. To share one thing between names, make it a `ref`.',
      code: `var a = @[1, 2, 3]
var b = a
b[0] = 99
echo a, " ", b

type Box = ref object
  value: int

let first = Box(value: 1)
let second = first
second.value = 99
echo first.value
echo first == second
echo first == Box(value: 99)`,
      out: `@[1, 2, 3] @[99, 2, 3]
99
true
false`,
    },
    'pl-structs': {
      note: 'An `object` is copied by `=`. Its fields print and compare without any code from you.',
      code: `type
  Level = enum
    beginner, expert
  Student = object
    name: string
    level: Level

let asha = Student(name: "Asha")
var later = asha
later.level = expert
echo asha
echo later
echo asha == Student(name: "Asha", level: beginner)
echo ord(expert)`,
      out: `(name: "Asha", level: beginner)
(name: "Asha", level: expert)
true
1`,
    },
    'pl-modules': {
      note: 'A file is a module. A star after a name, `hello*`, lets other files use it.',
      code: `import std/algorithm
import greeting

echo hello("Asha")
echo sorted([3, 9, 4])
echo greeting.hello("Ravi")`,
      files: [{ name: 'greeting.nim', code: `const word = "Hello"

proc hello*(name: string): string =
  word & ", " & name & "!"` }],
      out: `Hello, Asha!
@[3, 4, 9]
Hello, Ravi!`,
    },
    'pl-testing': {
      note: '`std/unittest` comes with Nim. A `check` that fails shows the values on both sides.',
      code: `import std/unittest

func isLeap(year: int): bool =
  year mod 4 == 0 and year mod 100 != 0 or year mod 400 == 0

suite "leap years":
  test "every fourth year":
    check isLeap(2028)

  test "centuries":
    check not isLeap(1900)
    check isLeap(2000)`,
      out: `[Suite] leap years
  [OK] every fourth year
  [OK] centuries`,
    },
    'pl-projects': {
      note: 'An expense list: a `CountTable` adds up and sorts itself, the largest first.',
      code: `import std/[strformat, strutils, tables]

var totals = initCountTable[string]()
for line in stdin.lines:
  let parts = line.splitWhitespace
  totals.inc(parts[0], parseInt(parts[1]))

totals.sort()
var all = 0
for item, sum in totals:
  echo &"{item:<6} {sum:>4}"
  all += sum
echo "Total: ", all`,
      in: `tea 10
bus 25
tea 20`,
      out: `tea      30
bus      25
Total: 55`,
    },
    'pl-next-language': {
      note: `The trap: \`totalPrice\`, \`totalprice\` and \`total_price\` are one name. Only the first letter's case counts.`,
      code: `let totalPrice = 250
echo total_price
echo totalprice

type Tea = object
  cost: int
let tea = Tea(cost: 10)
echo tea.cost`,
      out: `250
250
10`,
    },
    'pl-first-program': {
      note: 'One line is a whole program. `echo` prints and ends the line.',
      code: 'echo "Hello, Nexora!"',
      out: 'Hello, Nexora!',
    },
    'pl-variables': {
      note: '`let` is set once, `var` can change, `const` is known while compiling. The type is worked out.',
      code: `let name = "Asha"
var age = 19
age += 1
echo name, " is ", age

const city = "Pune"
echo city
var price: float = 2
echo price
echo typeof(age)`,
      out: `Asha is 20
Pune
2.0
int`,
    },
    'pl-numbers': {
      note: '`/` always gives a decimal; `div` and `mod` are for whole numbers. Going past the limit is an error.',
      code: `import std/math

echo 7 div 2
echo 7 / 2
echo -7 mod 3
echo floorMod(-7, 3)
echo 2 ^ 10
try:
  var big = high(int)
  inc big
except OverflowDefect:
  echo "too large"
echo 0.1 + 0.2`,
      out: `3
3.5
-1
2
1024
too large
0.30000000000000004`,
    },
    'pl-bits': {
      note: 'On numbers `and`, `or` and `xor` work on the bits. `toBin` writes as many bits as you ask for.',
      code: `import std/strutils

let a = 0b110
let b = 0b011
echo toBin(a and b, 3)
echo toBin(a or b, 3)
echo toBin(a xor b, 3)
echo 1 shl 4`,
      out: `010
111
101
16`,
    },
    'pl-text': {
      note: '`len` counts bytes, `runeLen` characters. Single quotes make one `char`, which is one byte.',
      code: `import std/unicode

let word = "नदी"
echo word.len
echo word.runeLen
echo word.runeAt(0)
echo ord('A')
echo chr(98)
echo "Nim"[0], " ", "Nim"[^1]`,
      out: `9
3
न
65
b
N m`,
    },
    'pl-input-output': {
      note: '`stdin.readLine` gives a line, `parseInt` a number. `&"…"` puts values into text.',
      code: `import std/[math, sequtils, strformat, strutils]

let name = stdin.readLine
let nums = stdin.readLine.splitWhitespace.map(parseInt)
echo &"Hello, {name}!"
echo "Sum: ", sum(nums)
echo &"{nums[0] / 2:.2f}"`,
      in: `Asha
3 4`,
      out: `Hello, Asha!
Sum: 7
1.50`,
    },
  },
}
export default nim
