import type { AtlasLanguage } from '@/pages/learn-ink/languages/atlas'

const lua: AtlasLanguage = {
  ready: true,
  version: 'Lua 5.4',
  line: 'Small and fast, made to live inside games and other programs.',
  about: {
    why: 'A team in Brazil made it in 1993, so that engineers could adjust a large program without building it again.',
    use: 'Inside other programs: game engines, Neovim, Redis. Roblox uses its own version of it.',
    not: 'A whole program on its own. The library is very small, so you would add a lot yourself.',
  },
  docs: [
    { label: 'Lua 5.4 reference manual', href: 'https://www.lua.org/manual/5.4/' },
    { label: 'Programming in Lua', href: 'https://www.lua.org/pil/' },
    { label: 'Where Lua came from', href: 'https://www.lua.org/history.html' },
  ],
  stops: {
    'pl-arrays': {
      note: `Counting starts at 1. Lists are tables, Lua's only container; past the end is \`nil\`.`,
      code: `local nums = { 3, 1, 4 }
table.insert(nums, 5)
nums[#nums + 1] = 9
print(nums[1], nums[#nums])
print(#nums)
print(nums[0], nums[99])
print(table.remove(nums))
print(table.concat(nums, ", "))`,
      out: `3	9
5
nil	nil
9
3, 1, 4, 5`,
    },
    'pl-grids': {
      note: 'A table of tables. Make every row in the loop, so each one is its own.',
      code: `local grid = {}
for r = 1, 2 do
  grid[r] = {}
  for c = 1, 3 do grid[r][c] = 0 end
end

grid[1][2] = 5
for _, row in ipairs(grid) do
  print(table.concat(row, " "))
end`,
      out: `0 5 0
0 0 0`,
    },
    'pl-strings': {
      note: `Strings never change; you get a new one. Patterns are Lua's own, with \`%\` for \`\\\`.`,
      code: `local s = "red,green,blue"
for word in s:gmatch("[^,]+") do io.write(word, " ") end
print()
print(s:sub(5, 9))
print(s:upper())
print(s:find("green"))
print((s:gsub("red", "pink")))
print(s)`,
      out: `red green blue 
green
RED,GREEN,BLUE
5	9
pink,green,blue
red,green,blue`,
    },
    'pl-maps-sets': {
      note: 'A map is a table too. `pairs` walks it in no fixed order, so sort the keys.',
      code: `local counts = {}
for _, w in ipairs({ "tea", "milk", "tea" }) do
  counts[w] = (counts[w] or 0) + 1
end

local keys = {}
for k in pairs(counts) do keys[#keys + 1] = k end
table.sort(keys)
for _, k in ipairs(keys) do print(k, counts[k]) end

print(counts.sugar)
counts.tea = nil
print(counts.tea)`,
      out: `milk	1
tea	2
nil
nil`,
    },
    'pl-iteration': {
      note: 'There is no built-in map or filter. A loop, or a function of your own, does it.',
      code: `local function map(list, f)
  local out = {}
  for i, v in ipairs(list) do out[i] = f(v) end
  return out
end

local squares = map({ 1, 2, 3 }, function(n) return n * n end)
print(table.concat(squares, " "))

local sum = 0
for i, n in ipairs(squares) do
  if n % 2 == 1 then sum = sum + n end
end
print(sum)`,
      out: `1 4 9
10`,
    },
    'pl-conditions': {
      note: 'Not equal is `~=`. Only `false` and `nil` count as false; 0 counts as true.',
      code: `local age = 16
print(age >= 13 and age <= 19)
print(age ~= 18)
print(not (age > 18))
if 0 then print("0 is true") end

local name = nil
print(name or "nobody")`,
      out: `true
true
true
0 is true
nobody`,
    },
    'pl-if': {
      note: '`then` and `end` make the block. No `switch`: use a chain, or look it up in a table.',
      code: `local marks = 72
if marks >= 90 then
  print("A")
elseif marks >= 60 then
  print("B")
else
  print("C")
end

local days = { [6] = "Saturday", [7] = "Sunday" }
print(days[6] or "a weekday")`,
      out: `B
Saturday`,
    },
    'pl-loops': {
      note: '`for i = 1, 3` includes the 3. There is no `continue`: use an `if`, or `goto`.',
      code: `for i = 1, 3 do
  print(i)
end

for n = 5, 1, -1 do
  if n == 2 then break end
  if n ~= 4 then print("n = " .. n) end
end

local n = 20
while n > 3 do n = n // 2 end
print(n)`,
      out: `1
2
3
n = 5
n = 3
2`,
    },
    'pl-patterns': {
      note: '`rep` repeats text. Use `io.write` to stay on the line.',
      code: `for row = 1, 4 do
  print(("*"):rep(row))
end

for row = 1, 3 do
  for col = 1, row do
    io.write(col, " ")
  end
  print()
end`,
      out: `*
**
***
****
1 
1 2 
1 2 3 `,
    },
    'pl-debugging': {
      note: 'File, line, then what was wrong. `nil` value: nothing has that name. It is misspelled, or the data is missing.',
      code: `local student = { name = "Asha", marks = { 70, 80 } }

local function first_mark(s)
  return s.mark[1]
end

print(student.name)
print(first_mark(student))`,
      out: 'Asha',
      err: `lua: main.lua:4: attempt to index a nil value (field 'mark')
stack traceback:
	main.lua:4: in local 'first_mark'
	main.lua:8: in main chunk
	[C]: in ?`,
    },
    'pl-errors': {
      note: '`pcall` runs a function safely: first whether it worked, then the result or the error.',
      code: `local function read_age(text)
  local age = tonumber(text)
  if not age then error("not a number: " .. text, 0) end
  return age
end

print(pcall(read_age, "20"))
print(pcall(read_age, "abc"))

local ok, problem = pcall(read_age, "x1")
if not ok then print("Problem: " .. problem) end`,
      out: `true	20
false	not a number: abc
Problem: not a number: x1`,
    },
    'pl-files': {
      note: '`io.open` gives a file, or `nil` and a message. `<close>` closes it at the end of the block.',
      code: `do
  local out <close> = assert(io.open("notes.txt", "w"))
  out:write("first line\\n", "second line\\n")
end

for line in io.lines("notes.txt") do
  print(line:upper())
end
os.remove("notes.txt")
print(io.open("notes.txt"))`,
      out: `FIRST LINE
SECOND LINE
nil	notes.txt: No such file or directory	2`,
    },
    'pl-functions': {
      note: 'A function can give back several values. A missing argument is `nil`.',
      code: `local function area(width, height)
  height = height or 1
  return width * height
end

local function min_max(a, b)
  if a < b then return a, b end
  return b, a
end

print(area(3, 4))
print(area(3))
local low, high = min_max(9, 2)
print(low, high)`,
      out: `12
3
2	9`,
    },
    'pl-scope': {
      note: '`local` ends with its block. Forget the word and the name escapes to everyone.',
      code: `local total = 10
do
  local total = 99
  print(total)
end
print(total)

local function leak()
  escaped = "I am global"
end
leak()
print(escaped)`,
      out: `99
10
I am global`,
    },
    'pl-passing': {
      note: 'Tables are shared with the function, numbers are copied.',
      code: `local function add_item(list, count)
  table.insert(list, 4)
  count = count + 1
end

local numbers, count = { 1, 2, 3 }, 3
add_item(numbers, count)
print(#numbers, count)
print(table.concat(numbers, " "))`,
      out: `4	3
1 2 3 4`,
    },
    'pl-recursion': {
      note: 'Whole numbers have 64 bits and wrap around without a word: 25! comes out wrong.',
      code: `local function factorial(n)
  if n <= 1 then return 1 end
  return n * factorial(n - 1)
end

print(factorial(5))
print(factorial(20))
print(factorial(25))`,
      out: `120
2432902008176640000
7034535277573963776`,
    },
    'pl-closures': {
      note: 'Every function is a value and keeps the variables around it.',
      code: `local function counter()
  local count = 0
  return function()
    count = count + 1
    return count
  end
end

local tick = counter()
tick()
tick()
print(tick())
print(counter()())`,
      out: `3
1`,
    },
    'pl-memory': {
      note: 'Two names, one table. A copy you make yourself; unused tables are cleaned up for you.',
      code: `local a = { 1, 2 }
local b = a
local c = { table.unpack(a) }
table.insert(b, 3)
print(#a, #b, #c)
print(a == b)
print(c == { 1, 2 })`,
      out: `3	3	2
true
false`,
    },
    'pl-structs': {
      note: 'A record is a table with named fields. A wrong name gives `nil`, not an error.',
      code: `local asha = { name = "Asha", level = "beginner" }
asha.level = "expert"
print(asha.name, asha.level)
print(asha.levle)

local Color = { RED = 1, GREEN = 2 }
print(Color.GREEN)`,
      out: `Asha	expert
nil
2`,
    },
    'pl-modules': {
      note: 'A module is a file that returns a table. `require` runs it once and gives you that table.',
      code: `local greeting = require("greeting")

print(greeting.hello("Asha"))
print(math.max(3, 9, 4))`,
      files: [{ name: 'greeting.lua', code: `local M = {}

function M.hello(name)
  return "Hello, " .. name .. "!"
end

return M` }],
      out: `Hello, Asha!
9`,
    },
    'pl-testing': {
      note: 'No test library comes with Lua. `assert` stops at the first check that fails.',
      code: `local function is_leap(year)
  return year % 4 == 0 and year % 100 ~= 0
    or year % 400 == 0
end

local tests = {
  { 2028, true }, { 1900, false }, { 2000, true },
}
for _, t in ipairs(tests) do
  assert(is_leap(t[1]) == t[2], "wrong for " .. t[1])
end
print(#tests .. " tests passed")`,
      out: '3 tests passed',
    },
    'pl-projects': {
      note: 'An expense list: one table adds up, a second one gives the order.',
      code: `local totals, items, sum = {}, {}, 0
for line in io.lines() do
  local item, price = line:match("(%a+) (%d+)")
  if not totals[item] then
    totals[item] = 0
    items[#items + 1] = item
  end
  totals[item] = totals[item] + tonumber(price)
  sum = sum + tonumber(price)
end

table.sort(items, function(a, b)
  return totals[a] > totals[b]
end)
for _, item in ipairs(items) do
  print(string.format("%-6s %4d", item, totals[item]))
end
print("Total: " .. sum)`,
      in: `tea 10
bus 25
tea 20`,
      out: `tea      30
bus      25
Total: 55`,
    },
    'pl-next-language': {
      note: 'The trap: lists start at 1. Index 0 is no error, just an empty place.',
      code: `local list = { "a", "b", "c" }
print(list[0])
print(list[1])

list[0] = "hidden"
print(#list)
for i, v in ipairs(list) do
  io.write(i, "=", v, " ")
end
print()`,
      out: `nil
a
3
1=a 2=b 3=c `,
    },
    'pl-first-program': {
      note: 'One line is a whole program. `print` ends the line for you.',
      code: 'print("Hello, Nexora!")',
      out: 'Hello, Nexora!',
    },
    'pl-variables': {
      note: 'Write `local`. Without it, the variable is global: visible in the whole program.',
      code: `local name = "Asha"
local age = 19
age = age + 1
print(name .. " is " .. age)
print(type(age))

age = "twenty"
print(type(age))`,
      out: `Asha is 20
number
string`,
    },
    'pl-numbers': {
      note: '`/` always gives a decimal number, `//` rounds down. There is no `+=`.',
      code: `print(7 / 2)
print(7 // 2)
print(-7 // 2)
print(-7 % 3)
print(6 / 2)
print(2 ^ 10)
print(math.maxinteger + 1 == math.mininteger)`,
      out: `3.5
3
-4
2
3.0
1024.0
true`,
    },
    'pl-bits': {
      note: 'Xor is `~`, because `^` is power. `format` writes hex, but not binary.',
      code: `local a, b = 6, 3
print(a & b)
print(a | b)
print(a ~ b)
print(1 << 4)
print(string.format("%x", 255))`,
      out: `2
7
5
16
ff`,
    },
    'pl-text': {
      note: '`#` counts bytes. For characters, ask the `utf8` library.',
      code: `local word = "नदी"
print(#word)
print(utf8.len(word))
print(string.byte("A"))
print(string.char(98))
print(("Lua"):sub(1, 1))`,
      out: `9
3
65
b
L`,
    },
    'pl-input-output': {
      note: '`io.read()` reads a line, `io.read("n")` a number.',
      code: `local name = io.read()
local a = io.read("n")
local b = io.read("n")
print("Hello, " .. name .. "!")
io.write("Sum: ", a + b, "\\n")
print(string.format("%.2f", a / 2))`,
      in: `Asha
3 4`,
      out: `Hello, Asha!
Sum: 7
1.50`,
    },
  },
}
export default lua
