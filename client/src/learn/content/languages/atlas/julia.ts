import type { AtlasLanguage } from '@/pages/learn-ink/languages/atlas'

const julia: AtlasLanguage = {
  ready: true,
  version: 'Julia 1.10',
  line: 'Reads like maths, runs close to the speed of C.',
  about: {
    why: 'Its makers used many languages, each good at one part of the work and bad at others. In 2012 they wanted one: easy, and as fast as C.',
    use: 'Simulations, optimisation, climate and physics research.',
    not: 'Websites and very short scripts. Code is compiled when it first runs, and Python has far more libraries.',
  },
  docs: [
    { label: 'Julia 1.10 documentation', href: 'https://docs.julialang.org/en/v1.10/' },
    { label: 'Julia style guide', href: 'https://docs.julialang.org/en/v1.10/manual/style-guide/' },
    { label: 'Where Julia came from', href: 'https://julialang.org/blog/2012/02/why-we-created-julia/' },
  ],
  stops: {
    'pl-arrays': {
      note: 'Counting starts at 1, and `end` is the last place. A dot applies anything to every item.',
      code: `nums = [3, 1, 4]
push!(nums, 5)
println(nums[1], " ", nums[end])
println(length(nums))
println(nums[2:3])
println(pop!(nums))
println(nums .* 10)
println(get(nums, 99, "nothing there"))`,
      out: `3 5
4
[1, 4]
5
[30, 10, 40]
nothing there`,
    },
    'pl-grids': {
      note: 'Real matrices are built in: spaces between columns, `;` between rows. Memory goes by column.',
      code: `grid = [1 2 3; 4 5 6]
println(size(grid))
println(grid[1, 2])
println(grid[2, :])
println(vec(grid))
println(sum(grid, dims = 1))`,
      out: `(2, 3)
2
[4, 5, 6]
[1, 4, 2, 5, 3, 6]
[5 7 9]`,
    },
    'pl-strings': {
      note: '`*` joins strings, as in maths a product of words. Strings never change.',
      code: `s = "red,green,blue"
println(split(s, ","))
println(join(["a", "b"], "-"))
println(lowercase("RED"))
println(replace(s, "red" => "pink"))
println(occursin("blue", s))
println(s[5:9] * "!")`,
      out: `SubString{String}["red", "green", "blue"]
a-b
red
pink,green,blue
true
green!`,
    },
    'pl-maps-sets': {
      note: '`Dict` is the map, `=>` makes a pair. `get` has a value for a missing key.',
      code: `counts = Dict{String,Int}()
for w in ["tea", "milk", "tea"]
    counts[w] = get(counts, w, 0) + 1
end

for w in sort(collect(keys(counts)))
    println(w, ": ", counts[w])
end
println(haskey(counts, "sugar"))

seen = Set([1, 2, 2, 3])
println(length(seen), " ", 2 in seen)`,
      out: `milk: 1
tea: 2
false
3 true`,
    },
    'pl-iteration': {
      note: 'A comprehension builds the list; without the square brackets, nothing is stored.',
      code: `nums = 1:4
println([n^2 for n in nums if iseven(n)])
println(sum(n^2 for n in nums if iseven(n)))
println(reduce(*, nums))
println(filter(isodd, nums) .^ 2)

for (i, w) in enumerate(["a", "b"])
    println(i, " ", w)
end`,
      out: `[4, 16]
20
24
[1, 9]
1 a
2 b`,
    },
    'pl-conditions': {
      note: 'Only `true` and `false` count: `if 0` is an error. Comparisons can be chained.',
      code: `age = 16
println(13 <= age <= 19)
println(!(age > 18) && age != 0)

try
    if 0
        println("never")
    end
catch e
    println(typeof(e))
end

name = nothing
println(something(name, "nobody"))`,
      out: `true
true
TypeError
nobody`,
    },
    'pl-if': {
      note: 'No brackets, and `end` closes it. `if` gives back a value. There is no `switch`.',
      code: `marks = 72
grade = if marks >= 90
    "A"
elseif marks >= 60
    "B"
else
    "C"
end
println(grade)
println(marks >= 40 ? "pass" : "fail")

days = Dict(6 => "Saturday", 7 => "Sunday")
println(get(days, 6, "a weekday"))`,
      out: `B
pass
Saturday`,
    },
    'pl-loops': {
      note: '`1:3` includes the 3. `while` in a file needs a function or `global` to change outside names.',
      code: `for i in 1:3
    println(i)
end

for n in 5:-1:1
    n == 4 && continue
    n == 2 && break
    println("n = $n")
end

function halve(n)
    while n > 3
        n ÷= 2
    end
    return n
end
println(halve(20))`,
      out: `1
2
3
n = 5
n = 3
2`,
    },
    'pl-patterns': {
      note: '`^` repeats text. One `for` can hold both loops, separated by a comma.',
      code: `for row in 1:4
    println("*"^row)
end

for row in 1:3, col in 1:row
    print(col, col == row ? "\\n" : " ")
end`,
      out: `*
**
***
****
1
1 2
1 2 3`,
    },
    'pl-debugging': {
      note: 'The first line says what is wrong, the rest where. Here: places are counted from 1, not 0.',
      code: `function first_mark(marks)
    return marks[0]
end

println("Asha")
println(first_mark([70, 80, 90]))`,
      out: 'Asha',
      err: `ERROR: LoadError: BoundsError: attempt to access 3-element Vector{Int64} at index [0]
Stacktrace:
 [1] getindex
   @ ./essentials.jl:13 [inlined]
 [2] first_mark(marks::Vector{Int64})
   @ Main main.jl:2
 [3] top-level scope
   @ main.jl:6
in expression starting at main.jl:6`,
    },
    'pl-errors': {
      note: '`tryparse` gives `nothing` instead of an error, often simpler than `try`.',
      code: `function read_age(text)
    age = tryparse(Int, text)
    age === nothing && error("not a number: $text")
    return age
end

for text in ["20", "abc"]
    try
        println(read_age(text))
    catch e
        println("Problem: ", e.msg)
    finally
        println("checked $text")
    end
end`,
      out: `20
checked 20
Problem: not a number: abc
checked abc`,
    },
    'pl-files': {
      note: '`open … do` closes the file at `end`, also after an error.',
      code: `open("notes.txt", "w") do f
    println(f, "first line")
    println(f, "second line")
end

for line in eachline("notes.txt")
    println("> ", line)
end

println(read("notes.txt", String) |> length)
rm("notes.txt")
println(isfile("notes.txt"))`,
      out: `> first line
> second line
23
false`,
    },
    'pl-functions': {
      note: 'One name, many methods: Julia picks by the types of all arguments.',
      code: `area(width, height = 1) = width * height

describe(x::Int) = "a whole number"
describe(x::String) = "a text"

function min_max(nums)
    return minimum(nums), maximum(nums)
end

println(area(3, 4))
println(area(3))
println(describe(5), ", ", describe("tea"))
low, high = min_max([4, 9, 2])
println("$low to $high")`,
      out: `12
3
a whole number, a text
2 to 9`,
    },
    'pl-scope': {
      note: 'A function has its own names, and so has a loop. `global` reaches the outside one.',
      code: `total = 10
function change()
    total = 99
    return total
end
println(change())
println(total)

for n in 1:2
    global total += n
end
println(total)`,
      out: `99
10
13`,
    },
    'pl-passing': {
      note: 'Arrays are shared with the function. By habit, a name ending in `!` warns that it changes them.',
      code: `function add_item!(list)
    push!(list, 4)
end

function restart(list)
    list = [0]
end

numbers = [1, 2, 3]
add_item!(numbers)
restart(numbers)
println(numbers)
println(sort(numbers, rev = true))`,
      out: `[1, 2, 3, 4]
[4, 3, 2, 1]`,
    },
    'pl-recursion': {
      note: 'Whole numbers have 64 bits and overflow without a word. `big` keeps every digit.',
      code: `factorial_of(n) = n <= 1 ? one(n) : n * factorial_of(n - 1)

println(factorial_of(5))
println(factorial_of(25))
println(factorial_of(big(25)))`,
      out: `120
7034535277573963776
15511210043330985984000000`,
    },
    'pl-closures': {
      note: '`n -> n * 2` is a function without a name. It keeps the variables around it.',
      code: `function counter()
    count = 0
    return () -> count += 1
end

tick = counter()
tick()
tick()
println(tick())

double = n -> n * 2
println(double(21))
println(map(double, [1, 2, 3]))`,
      out: `3
42
[2, 4, 6]`,
    },
    'pl-memory': {
      note: '`=` shares an array, `copy` makes a new one. `===` asks if it is the same one.',
      code: `a = [1, 2]
b = a
c = copy(a)
push!(b, 3)
println(a, " ", c)
println(a === b, " ", a === c)

part = @view a[1:2]
part[1] = 99
println(a)`,
      out: `[1, 2, 3] [1, 2]
true false
[99, 2, 3]`,
    },
    'pl-structs': {
      note: `A \`struct\` can't change after it is made; \`mutable struct\` can.`,
      code: `struct Point
    x::Int
    y::Int
end

mutable struct Student
    name::String
    marks::Int
end

@enum Level beginner expert

println(Point(1, 2) == Point(1, 2))
asha = Student("Asha", 72)
asha.marks += 8
println(asha)
println(expert, " ", Int(expert))`,
      out: `true
Student("Asha", 80)
expert 1`,
    },
    'pl-modules': {
      note: '`include` brings in a file, `using` brings in names. A dot means: a module of this program.',
      code: `include("greeting.jl")
using .Greeting
using LinearAlgebra: dot

println(hello("Asha"))
println(dot([1, 2], [3, 4]))`,
      files: [{ name: 'greeting.jl', code: `module Greeting

export hello

hello(name) = "Hello, $(name)!"

end` }],
      out: `Hello, Asha!
11`,
    },
    'pl-testing': {
      note: '`Test` comes with Julia. `@test` takes any condition and shows both sides when it fails.',
      code: `using Test

is_leap(y) = y % 4 == 0 && y % 100 != 0 || y % 400 == 0

@testset "leap years" begin
    @test is_leap(2028)
    @test !is_leap(1900)
    @test is_leap(2000)
    @test 0.1 + 0.2 ≈ 0.3
end`,
      out: `Test Summary: | Pass  Total  Time
leap years    |    4      4  …`,
    },
    'pl-projects': {
      note: 'An expense list: `sort` with `by` puts the largest first, `@printf` lines it up.',
      code: `using Printf

function main()
    totals = Dict{String,Int}()
    for line in eachline()
        item, price = split(line)
        totals[item] = get(totals, item, 0) + parse(Int, price)
    end

    rows = sort(collect(totals), by = last, rev = true)
    for (item, n) in rows
        @printf("%-6s %4d\\n", item, n)
    end
    println("Total: ", sum(values(totals)))
end

main()`,
      in: `tea 10
bus 25
tea 20`,
      out: `tea      30
bus      25
Total: 55`,
    },
    'pl-next-language': {
      note: 'The trap: `*` and `==` work on whole arrays. With a dot, they go item by item.',
      code: `a = [1 2; 3 4]
println(a * a)
println(a .* a)

x = [1, 2, 3]
println(x == [1, 2, 4])
println(x .== [1, 2, 4])`,
      out: `[7 10; 15 22]
[1 4; 9 16]
false
Bool[1, 1, 0]`,
    },
    'pl-first-program': {
      note: 'One line is a whole program. It is compiled just before it runs.',
      code: 'println("Hello, Nexora!")',
      out: 'Hello, Nexora!',
    },
    'pl-variables': {
      note: 'No keyword. Names may use any letters, also `π` or `x₁`.',
      code: `name = "Asha"
age = 19
age += 1
println("$name is $age")
println(typeof(age))

age = "twenty"
println(typeof(age))
println(round(2π, digits = 2))`,
      out: `Asha is 20
Int64
String
6.28`,
    },
    'pl-numbers': {
      note: '`/` gives a decimal number, `÷` stays whole. `mod` is never below 0 here, `%` can be.',
      code: `println(7 / 2)
println(7 ÷ 2)
println(-7 % 3)
println(mod(-7, 3))
println(2^10)
println(1 // 3 + 1 // 6)
println(typemax(Int) + 1 == typemin(Int))
println(big(2)^100)`,
      out: `3.5
3
-1
2
1024
1//2
true
1267650600228229401496703205376`,
    },
    'pl-bits': {
      note: 'Xor is `⊻`, or `xor(a, b)`, because `^` is power.',
      code: `a, b = 0b110, 0b011
println(string(a & b, base = 2))
println(string(a | b, base = 2))
println(string(a ⊻ b, base = 2))
println(1 << 4)
println(bitstring(Int8(6)))`,
      out: `10
111
101
16
00000110`,
    },
    'pl-text': {
      note: 'Double quotes make a string, single quotes one character. An index counts bytes.',
      code: `word = "नदी"
println(length(word))
println(sizeof(word))
println(Int('A'))
println(Char(98))
println(first(word), " ", word[1])
println(nextind(word, 1))`,
      out: `3
9
65
b
न न
4`,
    },
    'pl-input-output': {
      note: '`parse` makes a number out of text; with a dot, `parse.(…)`, out of every item in a list.',
      code: `name = readline()
a, b = parse.(Int, split(readline()))
println("Hello, $(name)!")
print("Sum: ", a + b, "\\n")
println(round(a / 2, digits = 2))`,
      in: `Asha
3 4`,
      out: `Hello, Asha!
Sum: 7
1.5`,
    },
  },
}
export default julia
