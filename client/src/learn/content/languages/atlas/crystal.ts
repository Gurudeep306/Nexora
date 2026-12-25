import type { AtlasLanguage } from '@/pages/learn-ink/languages/atlas'

const crystal: AtlasLanguage = {
  ready: true,
  version: 'Crystal 1.11',
  line: 'Looks like Ruby, but is compiled, checks types first and runs fast.',
  about: {
    why: 'Its makers at Manas loved Ruby but had to move slow parts to other languages. In 2011 they began a compiled one like Ruby.',
    use: 'Web servers and tools, such as parts of the search engine Kagi and the message broker LavinMQ.',
    not: 'Phone apps, and work that needs many ready libraries: Ruby and Python have far more.',
  },
  docs: [
    { label: 'Crystal reference', href: 'https://crystal-lang.org/reference/1.11/' },
    { label: `Crystal's standard library`, href: 'https://crystal-lang.org/api/1.11.2/' },
    { label: 'Where Crystal came from', href: 'https://manas.tech/blog/2016/04/01/the-story-behind-crystal/' },
  ],
  stops: {
    'pl-arrays': {
      note: 'Reading past the end is an error. `nums[99]?` gives `nil` instead.',
      code: `nums = [3, 1, 4]
nums << 5
puts nums
puts nums[0], nums[-1]
p nums[99]?
puts nums.size
puts nums[1..2]
puts nums.pop

empty = [] of String
puts empty.size`,
      out: `[3, 1, 4, 5]
3
5
nil
4
[1, 4]
5
0`,
    },
    'pl-grids': {
      note: 'Make the rows in a block, so that each is its own. An empty array needs its type written down.',
      code: `grid = Array.new(2) { Array.new(3, 0) }
grid[0][1] = 5
grid.each { |row| puts row.join(" ") }

shared = Array.new(2, [0, 0])
shared[0][0] = 9
p shared`,
      out: `0 5 0
0 0 0
[[9, 0], [9, 0]]`,
    },
    'pl-strings': {
      note: 'A string never changes: each method gives a new one. To build a long one, use `String.build`.',
      code: `s = "red,green,blue"
puts s.split(",")
puts s[4..8]
puts s.upcase
puts s.sub("red", "pink")
puts s.includes?("blue")
puts ["a", "b"].join("-")

line = String.build do |io|
  3.times { |i| io << i << ";" }
end
puts line`,
      out: `["red", "green", "blue"]
green
RED,GREEN,BLUE
pink,green,blue
true
a-b
0;1;2;`,
    },
    'pl-maps-sets': {
      note: 'A `Hash` keeps the order you added things in. An empty one needs its two types.',
      code: `counts = Hash(String, Int32).new(0)
%w[tea milk tea].each { |w| counts[w] += 1 }
puts counts
puts counts["sugar"]
puts counts.has_key?("sugar")

prices = {"tea" => 10, "bus" => 25}
p prices["milk"]?

puts Set{1, 2, 2, 3}.size`,
      out: `{"tea" => 2, "milk" => 1}
0
false
nil
3`,
    },
    'pl-iteration': {
      note: '`&.even?` is short for a block that calls one method. `select` is filter, `reduce` is fold.',
      code: `nums = [1, 2, 3, 4]
puts nums.select(&.even?).map { |n| n * n }.sum
puts nums.reduce(1) { |acc, n| acc * n }

nums.each_with_index { |n, i| print i, ":", n, " " }
puts
nums.zip(%w[a b c d]).first(2).each { |pair| p pair }`,
      out: `20
24
0:1 1:2 2:3 3:4 
{1, "a"}
{2, "b"}`,
    },
    'pl-conditions': {
      note: 'Only `false`, `nil` and null pointers count as false. Zero and an empty string count as true.',
      code: `age = 16
puts age >= 13 && age <= 19
puts 13 <= age <= 19
puts age != 18
zero = 0
puts "0 is true" if zero

name = ENV["NO_SUCH_NAME"]?
puts name || "nobody"`,
      out: `true
true
true
0 is true
nobody`,
    },
    'pl-if': {
      note: '`if` and `case` give back a value. `case` takes values, ranges and types.',
      code: `marks = 72
result = marks >= 40 ? "pass" : "fail"
puts result

grade = case marks
        when .>=(90) then "A"
        when 60..89  then "B"
        else              "C"
        end
puts grade
puts "well done" unless marks < 60`,
      out: `pass
B
well done`,
    },
    'pl-loops': {
      note: 'A method with a block does the repeating. There is no `for`.',
      code: `3.times { |i| puts i }

(1..5).each do |n|
  next if n == 2
  break if n == 4
  puts "n = #{n}"
end

n = 20
while n > 3
  n //= 2
end
puts n`,
      out: `0
1
2
n = 1
n = 3
2`,
    },
    'pl-patterns': {
      note: 'Text times a number repeats it. `print` stays on the line.',
      code: `1.upto(4) do |row|
  puts "*" * row
end

1.upto(3) do |row|
  1.upto(row) { |col| print col, " " }
  puts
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
      note: 'The compiler follows the types through your calls and stops where they no longer fit.',
      code: `def total(a : Int32, b : Int32)
  a + b
end

puts total(10, 20)
puts total(10, "20")`,
      err: `Showing last frame. Use --error-trace for full trace.

In main.cr:6:16

 6 | puts total(10, "20")
                    ^
Error: expected argument #2 to 'total' to be Int32, not String

Overloads are:
 - total(a : Int32, b : Int32)`,
    },
    'pl-errors': {
      note: '`begin`, `rescue`, `ensure`. A method ending in `?` often gives `nil` instead of an error.',
      code: `def read_age(text)
  text.to_i
ensure
  puts "checked #{text}"
end

["20", "abc"].each do |text|
  puts read_age(text)
rescue ex : ArgumentError
  puts "Problem: #{ex.message}"
end
p "abc".to_i?`,
      out: `checked 20
20
checked abc
Problem: Invalid Int32: "abc"
nil`,
    },
    'pl-files': {
      note: 'Give `File.open` a block and the file closes itself, also after an error.',
      code: `File.open("notes.txt", "w") do |file|
  file.puts "first line"
  file.puts "second line"
end

File.each_line("notes.txt") { |line| puts line.upcase }
File.delete("notes.txt")
puts File.exists?("notes.txt")`,
      out: `FIRST LINE
SECOND LINE
false`,
    },
    'pl-functions': {
      note: 'Types are optional. With types you can write several versions of one name.',
      code: `def area(width, height = 1)
  width * height
end

def show(value : Int32)
  "number #{value}"
end

def show(value : String)
  "text #{value}"
end

puts area(3, 4)
puts area(3)
puts area(height: 5, width: 2)
puts show(7)
puts show("tea")`,
      out: `12
3
10
number 7
text tea`,
    },
    'pl-scope': {
      note: `A \`def\` can't see the variables outside it. A block can, and it can change them.`,
      code: `total = 10

def change
  total = 99
  total + 1
end

puts change
puts total

[1, 2].each { |n| total += n }
puts total`,
      out: `100
10
13`,
    },
    'pl-passing': {
      note: 'An array is shared with the method, not copied. A struct, like a number, is copied.',
      code: `def add_item(list)
  list << 4
end

def replace(list)
  list = [0]
  list.size
end

numbers = [1, 2, 3]
add_item(numbers)
replace(numbers)
puts numbers
add_item(numbers.dup)
puts numbers`,
      out: `[1, 2, 3, 4]
[1, 2, 3, 4]`,
    },
    'pl-recursion': {
      note: 'Name the type of the argument to choose the size: `Int64` holds 20!, but not 21!.',
      code: `def factorial(n : Int64) : Int64
  return 1_i64 if n <= 1

  n * factorial(n - 1)
end

puts factorial(5)
puts factorial(20)

def sum(list : Array(Int32)) : Int32
  list.empty? ? 0 : list[0] + sum(list[1..])
end

puts sum([1, 2, 3, 4])`,
      out: `120
2432902008176640000
10`,
    },
    'pl-closures': {
      note: '`->` makes a function value, called a `Proc`. It keeps the variables around it.',
      code: `def counter
  count = 0
  -> { count += 1 }
end

tick = counter
tick.call
tick.call
puts tick.call

double = ->(n : Int32) { n * 2 }
puts double.call(5)
puts [1, 2, 3].map(&double)`,
      out: `3
10
[2, 4, 6]`,
    },
    'pl-memory': {
      note: 'Every array and object is reached through a reference. Unused ones are cleaned up for you.',
      code: `a = [1, 2]
b = a
c = a.dup
b << 3
puts a, c
puts a.same?(b), a.same?(c)
puts a == [1, 2, 3]`,
      out: `[1, 2, 3]
[1, 2]
true
false
true`,
    },
    'pl-structs': {
      note: `\`record\` makes a small struct that can't change. \`copy_with\` gives a changed copy.`,
      code: `enum Level
  Beginner
  Expert
end

record Student, name : String, level : Level

asha = Student.new("Asha", Level::Beginner)
later = asha.copy_with(level: Level::Expert)
puts later.name, later.level
puts asha.level.beginner?
puts asha == Student.new("Asha", :beginner)
p later`,
      out: `Asha
Expert
true
true
Student(@name="Asha", @level=Level::Expert)`,
    },
    'pl-modules': {
      note: '`require "./greeting"` loads your own file; without `./` it loads a library.',
      code: `require "./greeting"
require "json"

puts Greeting.hello("Asha")
puts({ok: true}.to_json)`,
      files: [{ name: 'greeting.cr', code: `module Greeting
  WORD = "Hello"

  def self.hello(name)
    "#{WORD}, #{name}!"
  end
end` }],
      out: `Hello, Asha!
{"ok":true}`,
    },
    'pl-testing': {
      note: '`spec` comes with Crystal. `crystal spec` runs a whole folder of them. Each dot is a test that passed.',
      code: `require "spec"

def leap?(year)
  year % 4 == 0 && year % 100 != 0 || year % 400 == 0
end

describe "leap?" do
  it "takes every fourth year" do
    leap?(2028).should be_true
  end

  it "knows the centuries" do
    leap?(1900).should be_false
    leap?(2000).should be_true
  end
end`,
      out: `..

Finished in …
2 examples, 0 failures, 0 errors, 0 pending`,
    },
    'pl-projects': {
      note: 'An expense list: a `Hash` that starts every total at 0, then sorted with the largest first.',
      code: `totals = Hash(String, Int32).new(0)
STDIN.each_line do |line|
  item, price = line.split
  totals[item] += price.to_i
end

totals.to_a.sort_by { |_, sum| -sum }.each do |item, sum|
  puts "%-6s %4d" % {item, sum}
end
puts "Total: #{totals.values.sum}"`,
      in: `tea 10
bus 25
tea 20`,
      out: `tea      30
bus      25
Total: 55`,
    },
    'pl-next-language': {
      note: 'The trap: a value may also be `nil`, and the compiler makes you check that before you use it.',
      code: `names = {1 => "Asha"}
found = names[1]?
puts typeof(found)

if found
  puts found.upcase
end

puts names[2]?.try(&.upcase) || "nobody"
puts 'a' == "a"`,
      out: `(String | Nil)
ASHA
nobody
false`,
    },
    'pl-first-program': {
      note: 'One line is a whole program. `puts` prints and ends the line.',
      code: 'puts "Hello, Nexora!"',
      out: 'Hello, Nexora!',
    },
    'pl-variables': {
      note: 'No keyword and no type to write. The compiler works the type out from every value you give.',
      code: `name = "Asha"
age = 19
age += 1
puts "#{name} is #{age}"
puts typeof(age)

mixed = age > 5 ? 1 : "one"
puts typeof(mixed)`,
      out: `Asha is 20
Int32
(Int32 | String)`,
    },
    'pl-numbers': {
      note: '`/` always gives a decimal, `//` rounds down. Going past the limit is an error; `&+` wraps around.',
      code: `puts 7 / 2
puts 7 // 2
puts -7 // 2
puts -7 % 3
puts 2_i64 ** 40
puts Int32::MAX &+ 1
begin
  puts Int32::MAX + 1
rescue OverflowError
  puts "too large"
end
puts 0.1 + 0.2`,
      out: `3.5
3
-4
2
1099511627776
-2147483648
too large
0.30000000000000004`,
    },
    'pl-bits': {
      note: 'The signs are the usual ones. `to_s(2)` writes any number in binary.',
      code: `a = 0b110
b = 0b011
puts (a & b).to_s(2)
puts (a | b).to_s(2)
puts (a ^ b).to_s(2)
puts 1 << 4`,
      out: `10
111
101
16`,
    },
    'pl-text': {
      note: '`size` counts characters, `bytesize` bytes. Single quotes make one `Char`, not a string.',
      code: `word = "नदी"
puts word.size
puts word.bytesize
puts 'A'.ord
puts 98.chr
puts "Crystal"[0]
puts "Crystal"[-1]`,
      out: `3
9
65
b
C
l`,
    },
    'pl-input-output': {
      note: '`gets` may give `nil` at the end of the input. `read_line` never does, so it is easier to use.',
      code: `name = read_line
a, b = read_line.split.map(&.to_i)
puts "Hello, #{name}!"
print "Sum: ", a + b, "\\n"
puts "%.2f" % (a / 2)`,
      in: `Asha
3 4`,
      out: `Hello, Asha!
Sum: 7
1.50`,
    },
  },
}
export default crystal
