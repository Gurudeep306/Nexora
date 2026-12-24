import type { AtlasLanguage } from '@/pages/learn-ink/languages/atlas'

const ruby: AtlasLanguage = {
  ready: true,
  version: 'Ruby 3.4',
  line: 'Everything is an object, and code reads close to English.',
  about: {
    why: 'In 1993 Yukihiro Matsumoto looked for a scripting language that was easy to use and made of objects all through. He found none, so he wrote one.',
    use: 'Websites built with Ruby on Rails, such as GitHub and Shopify, and command line tools such as Homebrew.',
    not: 'Heavy calculation or phone apps. It runs much slower than C or Java, and few libraries help there.',
  },
  docs: [
    { label: 'Ruby 3.4 documentation', href: 'https://docs.ruby-lang.org/en/3.4/' },
    { label: 'Ruby style guide', href: 'https://rubystyle.guide/' },
    { label: 'Where Ruby came from', href: 'https://www.ruby-lang.org/en/documentation/faq/1' },
  ],
  stops: {
    'pl-arrays': {
      note: 'Reading past the end gives `nil`, not an error. `-1` is the last item.',
      code: `nums = [3, 1, 4]
nums << 1
nums.push(5)
p nums
puts nums[0], nums[-1]
p nums[99]
p nums.pop
p nums.first(2), nums.size`,
      out: `[3, 1, 4, 1, 5]
3
5
nil
5
[3, 1]
4`,
    },
    'pl-grids': {
      note: 'Make each row in a block. `Array.new(2, [0, 0])` would put the same row in twice.',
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
      note: '`!` at the end of a name means: change this string itself. `dup` makes a copy that may change.',
      code: `s = "red,green,blue".dup
p s.split(",")
puts s[0, 3], s[4..8]
puts s.sub("red", "pink")
puts s.include?("blue")

s << ",white"
s.upcase!
puts s`,
      out: `["red", "green", "blue"]
red
green
pink,green,blue
true
RED,GREEN,BLUE,WHITE`,
    },
    'pl-maps-sets': {
      note: 'A map is a `Hash`, and it keeps the order you added things in.',
      code: `counts = Hash.new(0)
%w[tea milk tea].each { |w| counts[w] += 1 }
p counts
puts counts["sugar"]
puts counts.key?("sugar")

seen = Set.new([1, 2, 2, 3])
puts seen.size`,
      out: `{"tea" => 2, "milk" => 1}
0
false
3`,
    },
    'pl-iteration': {
      note: '`select` is filter and `reduce` is fold; chain them with dots.',
      code: `nums = [1, 2, 3, 4]
puts nums.select(&:even?).map { |n| n * n }.sum
puts nums.reduce(1) { |acc, n| acc * n }

nums.each_with_index { |n, i| print i, ":", n, " " }
puts
nums.zip(%w[a b c d]).first(2).each { |pair| p pair }`,
      out: `20
24
0:1 1:2 2:3 3:4 
[1, "a"]
[2, "b"]`,
    },
    'pl-conditions': {
      note: 'Only `false` and `nil` count as false. Zero and an empty string count as true.',
      code: `age = 16
puts age >= 13 && age <= 19
puts age.between?(13, 19)
zero = 0
empty = ""
puts "0 is true" if zero
puts "'' is true" if empty
name = nil
puts name || "nobody"`,
      out: `true
true
0 is true
'' is true
nobody`,
    },
    'pl-if': {
      note: '`if` gives back a value. `case` matches ranges, and no `break` is needed.',
      code: `marks = 72
result = if marks >= 40 then "pass" else "fail" end
puts result

grade = case marks
        when 90.. then "A"
        when 60...90 then "B"
        else "C"
        end
puts grade
puts "well done" unless marks < 60`,
      out: `pass
B
well done`,
    },
    'pl-loops': {
      note: 'A method with a block does the repeating. `next` skips a round; `for` is rare.',
      code: `3.times { |i| puts i }

(1..5).each do |n|
  next if n == 2
  break if n == 4
  puts "n = #{n}"
end

n = 20
n /= 2 while n > 3
puts n`,
      out: `0
1
2
n = 1
n = 3
2`,
    },
    'pl-patterns': {
      note: 'Text times a number repeats it, so many patterns need only one loop.',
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
      note: 'Read it from the left: file, line, method, what went wrong, the kind of error.',
      code: `def total(prices)
  prices.sum
end

p total([10, 20])
p total([10, "20"])`,
      out: '30',
      err: `main.rb:2:in 'Integer#+': String can't be coerced into Integer (TypeError)
	from main.rb:2:in 'Array#sum'
	from main.rb:2:in 'Object#total'
	from main.rb:6:in '<main>'`,
    },
    'pl-errors': {
      note: `\`begin\`, \`rescue\`, \`ensure\`: Ruby's words for try, catch and finally.`,
      code: `def read_age(text)
  Integer(text)
rescue ArgumentError => e
  puts "Problem: #{e.message}"
  0
ensure
  puts "checked #{text}"
end

puts read_age("20")
puts read_age("abc")`,
      out: `checked 20
20
Problem: invalid value for Integer(): "abc"
checked abc
0`,
    },
    'pl-files': {
      note: 'Give `File.open` a block and the file closes itself, also after an error.',
      code: `File.open("notes.txt", "w") do |f|
  f.puts "first line"
  f.puts "second line"
end

File.foreach("notes.txt") { |line| puts line.chomp.upcase }
puts File.exist?("nothing.txt")
File.delete("notes.txt")`,
      out: `FIRST LINE
SECOND LINE
false`,
    },
    'pl-functions': {
      note: 'The last value is the answer, without `return`. Arguments can have names.',
      code: `def area(width, height = 1)
  width * height
end

def greet(name:, mark: "!")
  "Hello, #{name}#{mark}"
end

puts area(3, 4)
puts area(3)
puts greet(name: "Asha")`,
      out: `12
3
Hello, Asha!`,
    },
    'pl-scope': {
      note: `A \`def\` can't see the variables outside it. A block can, and it can change them.`,
      code: `total = 10

def look
  defined?(total) ? "sees total" : "no total here"
end

puts look
[1, 2].each { |n| total += n }
puts total`,
      out: `no total here
13`,
    },
    'pl-passing': {
      note: 'A function gets the same object, not a copy. `=` inside only moves its own name.',
      code: `def add_item(list)
  list << 4
end

def replace(list)
  list = [0]
  list
end

numbers = [1, 2, 3]
add_item(numbers)
replace(numbers)
p numbers`,
      out: '[1, 2, 3, 4]',
    },
    'pl-recursion': {
      note: 'Big integers make 25! exact. Too deep raises `SystemStackError`.',
      code: `def factorial(n)
  return 1 if n <= 1

  n * factorial(n - 1)
end

puts factorial(5)
puts factorial(25)`,
      out: `120
15511210043330985984000000`,
    },
    'pl-closures': {
      note: 'A lambda takes the variable itself along. Call it with `.call` or `.()`.',
      code: `def counter
  count = 0
  -> { count += 1 }
end

tick = counter
tick.call
tick.call
puts tick.()

double = ->(n) { n * 2 }
puts [1, 2, 3].map(&double).sum`,
      out: `3
12`,
    },
    'pl-memory': {
      note: 'Every name points to an object. `dup` makes a copy; unused ones are cleaned up for you.',
      code: `a = [1, 2]
b = a
c = a.dup
b << 3
p a, c
puts a.equal?(b), a.equal?(c)
puts a == [1, 2, 3]`,
      out: `[1, 2, 3]
[1, 2]
true
false
true`,
    },
    'pl-structs': {
      note: `\`Data\` makes a record that can't change, \`Struct\` one that can. Symbols do the job of enums.`,
      code: `Point = Data.define(:x, :y)
p1 = Point.new(x: 1, y: 2)
p2 = p1.with(y: 5)
p p1, p2
puts p1 == Point.new(1, 2)

Student = Struct.new(:name, :level)
s = Student.new("Asha", :beginner)
s.level = :expert
p s`,
      out: `#<data Point x=1, y=2>
#<data Point x=1, y=5>
true
#<struct Student name="Asha", level=:expert>`,
    },
    'pl-modules': {
      note: '`require_relative` loads your own file; `require` loads a library.',
      code: `require_relative "greeting"
require "json"

puts Greeting.hello("Asha")
puts JSON.generate({ ok: true })`,
      files: [{ name: 'greeting.rb', code: `module Greeting
  def self.hello(name)
    "Hello, #{name}!"
  end
end` }],
      out: `Hello, Asha!
{"ok":true}`,
    },
    'pl-testing': {
      note: 'Minitest comes with Ruby. Each method named `test_…` is one test, run in a new order each time.',
      code: `require "minitest/autorun"

def leap?(year)
  (year % 4).zero? && (year % 100 != 0 || (year % 400).zero?)
end

class LeapTest < Minitest::Test
  def test_every_fourth_year
    assert leap?(2028)
  end

  def test_centuries
    refute leap?(1900)
    assert leap?(2000)
  end
end`,
      out: `Run options: --seed …

# Running:

..

Finished in …

2 runs, 3 assertions, 0 failures, 0 errors, 0 skips`,
    },
    'pl-projects': {
      note: 'An expense list: `Hash.new(0)` starts every total at 0, `sort_by` puts the largest first.',
      code: `totals = Hash.new(0)
while (line = gets)
  item, price = line.split
  totals[item] += price.to_i
end

totals.sort_by { |_, sum| -sum }.each do |item, sum|
  puts format("%-6s %4d", item, sum)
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
      note: 'The trap: 0 and "" count as true. Ask `zero?` or `empty?` instead.',
      code: `stock = 0
puts "in stock" if stock
puts "sold out" if stock.zero?

text = ""
puts "has text" if text
puts "empty" if text.empty?`,
      out: `in stock
sold out
has text
empty`,
    },
    'pl-first-program': {
      note: 'One line is a whole program. `puts` prints and ends the line; brackets are optional.',
      code: 'puts "Hello, Nexora!"',
      out: 'Hello, Nexora!',
    },
    'pl-variables': {
      note: `No keyword and no type: the first \`=\` makes the variable. The value has a type, the name doesn't.`,
      code: `name = "Asha"
age = 19
age += 1
puts "#{name} is #{age}"
puts age.class

age = "twenty"
puts age.class`,
      out: `Asha is 20
Integer
String`,
    },
    'pl-numbers': {
      note: 'Dividing whole numbers rounds down, also below zero. Integers never overflow.',
      code: `puts 7 / 2
puts(-7 / 2)
puts(-7 % 3)
puts 7.0 / 2
puts 2**100
puts 0.1 + 0.2`,
      out: `3
-4
2
3.5
1267650600228229401496703205376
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
      note: 'A string knows its encoding, so `length` counts characters and `bytesize` counts bytes.',
      code: `word = "नदी"
puts word.length
puts word.bytesize
puts "A".ord
puts 98.chr
puts "Ruby"[0]`,
      out: `3
9
65
b
R`,
    },
    'pl-input-output': {
      note: '`gets` reads one line with its line end; `chomp` cuts that off.',
      code: `name = gets.chomp
a, b = gets.split.map(&:to_i)
puts "Hello, #{name}!"
print "Sum: ", a + b, "\\n"
puts format("%.2f", a / 2.0)`,
      in: `Asha
3 4`,
      out: `Hello, Asha!
Sum: 7
1.50`,
    },
  },
}
export default ruby
