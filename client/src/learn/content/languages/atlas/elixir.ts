import type { AtlasLanguage } from '@/pages/learn-ink/languages/atlas'

const elixir: AtlasLanguage = {
  ready: true,
  version: 'Elixir 1.18',
  line: `Functions and patterns on Erlang's machine, built for many small processes at once.`,
  about: {
    why: `José Valim began it in 2011. He wanted the strengths of Erlang's machine, with tools that make writing for it easier.`,
    use: 'Servers with very many people at once, such as the chat service Discord, and websites built with Phoenix.',
    not: 'Heavy calculation, which its machine does slowly, and small tools, which need that machine installed too.',
  },
  docs: [
    { label: 'Elixir documentation', href: 'https://hexdocs.pm/elixir/1.18/introduction.html' },
    { label: 'The standard library', href: 'https://hexdocs.pm/elixir/1.18/Kernel.html' },
    { label: 'What Elixir was made for', href: 'https://elixir-lang.org/blog/2013/08/08/elixir-design-goals/' },
  ],
  stops: {
    'pl-arrays': {
      note: 'The everyday collection is a linked list: quick at the front, a walk to any other place.',
      code: `nums = [3, 1, 4]
more = [9 | nums]
IO.inspect(more)
IO.puts(hd(more))
IO.puts(Enum.at(nums, -1))
IO.inspect(Enum.at(nums, 99))
IO.puts(length(more))
IO.inspect(Enum.slice(more, 1..2))
IO.inspect(nums ++ [5])`,
      out: `[9, 3, 1, 4]
9
4
nil
4
[3, 1]
[3, 1, 4, 5]`,
    },
    'pl-grids': {
      note: 'A list of lists for reading row by row. To reach any cell quickly, use a map with `{row, col}` keys.',
      code: `rows = for r <- 0..1, do: for(c <- 0..2, do: r * 3 + c)
Enum.each(rows, &IO.inspect/1)
IO.inspect(Enum.zip(rows))

grid = for r <- 0..1, c <- 0..2, into: %{}, do: {{r, c}, 0}
grid = Map.put(grid, {0, 1}, 5)
IO.puts(grid[{0, 1}])
IO.puts(map_size(grid))`,
      out: `[0, 1, 2]
[3, 4, 5]
[{0, 3}, {1, 4}, {2, 5}]
5
6`,
    },
    'pl-strings': {
      note: 'The functions live in `String` and give new strings. `<>` joins, `#{…}` puts a value in.',
      code: `s = "red,green,blue"
IO.inspect(String.split(s, ","))
IO.puts(String.slice(s, 4, 5))
IO.puts(String.upcase(s))
IO.puts(String.replace(s, "red", "pink"))
IO.puts(String.contains?(s, "blue"))
IO.puts("a" <> "-" <> "b")
IO.puts(Enum.join(["a", "b"], "-"))`,
      out: `["red", "green", "blue"]
green
RED,GREEN,BLUE
pink,green,blue
true
a-b
a-b`,
    },
    'pl-maps-sets': {
      note: '`%{…}` is a map. `counts["sugar"]` gives `nil` when the key is missing.',
      code: `counts = Enum.frequencies(["tea", "milk", "tea"])
IO.inspect(counts)
IO.puts(counts["tea"])
IO.inspect(counts["sugar"])

prices = %{tea: 10, bus: 25}
IO.puts(prices.tea)
IO.inspect(Map.put(prices, :milk, 30))

IO.puts(MapSet.size(MapSet.new([1, 2, 2, 3])))`,
      out: `%{"milk" => 1, "tea" => 2}
2
nil
10
%{tea: 10, bus: 25, milk: 30}
3`,
    },
    'pl-iteration': {
      note: '`|>` hands a value to the next function as its first argument, so a chain reads downwards.',
      code: `[1, 2, 3, 4]
|> Enum.filter(&(rem(&1, 2) == 0))
|> Enum.map(&(&1 * &1))
|> Enum.sum()
|> IO.puts()

IO.puts(Enum.reduce([1, 2, 3, 4], 1, fn n, acc -> n * acc end))

for {item, i} <- Enum.with_index(["a", "b"]) do
  IO.puts("#{i} #{item}")
end`,
      out: `20
24
0 a
1 b`,
    },
    'pl-conditions': {
      note: '`and` wants real booleans. `&&` takes anything: only `false` and `nil` count as false.',
      code: `age = 16
IO.puts(age >= 13 and age <= 19)
IO.puts(age != 18)
IO.puts(not (age == 16))

name = nil
IO.puts(name || "nobody")
IO.puts(1 == 1.0)
IO.puts(1 === 1.0)`,
      out: `true
true
false
nobody
true
false`,
    },
    'pl-if': {
      note: '`case` matches the shape of a value. `cond` takes the first line that is true.',
      code: `marks = 72
IO.puts(if marks >= 40, do: "pass", else: "fail")

grade =
  cond do
    marks >= 90 -> "A"
    marks >= 60 -> "B"
    true -> "C"
  end

IO.puts(grade)

case {:ok, 5} do
  {:ok, n} when n > 3 -> IO.puts("large: #{n}")
  {:ok, n} -> IO.puts("small: #{n}")
  {:error, why} -> IO.puts(why)
end`,
      out: `pass
B
large: 5`,
    },
    'pl-loops': {
      note: 'No `while` and no `break`. `for` goes through items; for the rest, a function calls itself.',
      code: `for i <- 1..3 do
  IO.puts(i)
end

for n <- 1..5, n != 2, n < 4 do
  IO.puts("n = #{n}")
end

defmodule Halve do
  def run(n) when n > 3, do: run(div(n, 2))
  def run(n), do: n
end

IO.puts(Halve.run(20))`,
      out: `1
2
3
n = 1
n = 3
2`,
    },
    'pl-patterns': {
      note: '`String.duplicate` repeats text, so one loop is enough.',
      code: `for row <- 1..4 do
  IO.puts(String.duplicate("*", row))
end

for row <- 1..3 do
  IO.puts(Enum.join(1..row, " "))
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
      note: 'The first line is the kind of error. Below it come the calls, the newest first, with file and line.',
      code: `defmodule Bill do
  def total(prices), do: Enum.sum(prices)
end

IO.puts(Bill.total([10, 20]))
IO.puts(Bill.total([10, "20"]))`,
      out: '30',
      err: `** (ArithmeticError) bad argument in arithmetic expression: "20" + 10
    :erlang.+("20", 10)
    (elixir 1.18.4) lib/enum.ex:2546: Enum."-sum/1-lists^foldl/2-0-"/2
    main.exs:6: (file)`,
    },
    'pl-errors': {
      note: 'The habit is to return `{:ok, value}` or `{:error, why}`. `raise` and `rescue` are for surprises.',
      code: `defmodule Age do
  def read(text) do
    case Integer.parse(text) do
      {age, ""} -> {:ok, age}
      _ -> {:error, "not a number: #{text}"}
    end
  end
end

for text <- ["20", "abc"] do
  case Age.read(text) do
    {:ok, age} -> IO.puts(age)
    {:error, why} -> IO.puts("Problem: #{why}")
  end
end

try do
  String.to_integer("abc")
rescue
  ArgumentError -> IO.puts("rescued")
end`,
      out: `20
Problem: not a number: abc
rescued`,
    },
    'pl-files': {
      note: 'A name with `!` raises an error when it fails; the same name without it returns `{:error, …}`.',
      code: `File.open!("notes.txt", [:write], fn file ->
  IO.puts(file, "first line")
  IO.puts(file, "second line")
end)

for line <- File.stream!("notes.txt") do
  IO.puts(line |> String.trim() |> String.upcase())
end

File.rm!("notes.txt")
IO.inspect(File.read("notes.txt"))`,
      out: `FIRST LINE
SECOND LINE
{:error, :enoent}`,
    },
    'pl-functions': {
      note: 'Named functions live in a module. Several versions with one name: the first that matches is used.',
      code: `defmodule Shape do
  def area(side), do: area(side, side)
  def area(width, height), do: width * height

  def name(0), do: "nothing"
  def name(n) when n < 10, do: "small"
  def name(_), do: "large"

  def min_max(nums), do: {Enum.min(nums), Enum.max(nums)}
end

IO.puts(Shape.area(3, 4))
IO.puts(Shape.area(5))
IO.puts(Shape.name(7))
{low, high} = Shape.min_max([4, 9, 2])
IO.puts("#{low} to #{high}")`,
      out: `12
25
small
2 to 9`,
    },
    'pl-scope': {
      note: `A block sees the names outside it but can't change them. Take the block's value instead.`,
      code: `total = 10

seen =
  if total > 5 do
    total = total + 89
    total
  end

IO.puts(seen)
IO.puts(total)

defmodule Look do
  def names, do: binding()
end

IO.inspect(Look.names())`,
      out: `99
10
[]`,
    },
    'pl-passing': {
      note: 'Nothing can be changed, so a function never touches your data. It gives back a new version.',
      code: `defmodule Items do
  def add(list), do: list ++ [4]
end

numbers = [1, 2, 3]
longer = Items.add(numbers)
IO.inspect(longer)
IO.inspect(numbers)`,
      out: `[1, 2, 3, 4]
[1, 2, 3]`,
    },
    'pl-recursion': {
      note: 'A pattern takes the first item off a list. The stopping case is a version of its own.',
      code: `defmodule Repeat do
  def factorial(0), do: 1
  def factorial(n), do: n * factorial(n - 1)

  def sum([]), do: 0
  def sum([first | rest]), do: first + sum(rest)
end

IO.puts(Repeat.factorial(5))
IO.puts(Repeat.factorial(25))
IO.puts(Repeat.sum([1, 2, 3, 4]))`,
      out: `120
15511210043330985984000000
10`,
    },
    'pl-closures': {
      note: 'A function in a variable is called with a dot: `add.(5)`. `&(&1 * 2)` is the short way to write one.',
      code: `make_adder = fn step -> fn n -> n + step end end
add_ten = make_adder.(10)
IO.puts(add_ten.(5))

double = &(&1 * 2)
IO.puts(double.(5))
IO.inspect(Enum.map([1, 2, 3], double))
IO.inspect(Enum.map(["a", "b"], &String.upcase/1))`,
      out: `15
10
[2, 4, 6]
["A", "B"]`,
    },
    'pl-memory': {
      note: 'Values never change. What must change lives in a process, and others ask it: here an `Agent`.',
      code: `a = [1, 2, 3]
b = a
a = [0 | a]
IO.inspect({a, b})

{:ok, box} = Agent.start_link(fn -> 1 end)
Agent.update(box, fn n -> n + 98 end)
IO.puts(Agent.get(box, fn n -> n end))`,
      out: `{[0, 1, 2, 3], [1, 2, 3]}
99`,
    },
    'pl-structs': {
      note: 'A struct is a map with fixed fields. The bar in `%{…}` makes a changed copy.',
      code: `defmodule Student do
  defstruct [:name, level: :beginner]
end

defmodule Show do
  def run do
    asha = %Student{name: "Asha"}
    later = %{asha | level: :expert}
    IO.inspect(later)
    IO.puts(asha.level)
    %Student{name: name} = later
    IO.puts(name)
    IO.puts(asha == %Student{name: "Asha"})
  end
end

Show.run()`,
      out: `%Student{name: "Asha", level: :expert}
beginner
Asha
true`,
    },
    'pl-modules': {
      note: 'A script loads a file with `Code.require_file`. In a Mix project every module is found by itself.',
      code: `Code.require_file("greeting.exs")

defmodule Main do
  alias Greeting, as: G
  def run, do: IO.puts(G.hello("Asha"))
end

Main.run()
IO.inspect(Enum.sort([3, 9, 4]))`,
      files: [{ name: 'greeting.exs', code: `defmodule Greeting do
  @word "Hello"

  def hello(name), do: join(name)
  defp join(name), do: "#{@word}, #{name}!"
end` }],
      out: `Hello, Asha!
[3, 4, 9]`,
    },
    'pl-testing': {
      note: 'ExUnit comes with Elixir. The dots are tests that passed; the seed sets their order.',
      code: `ExUnit.start(autorun: false)

defmodule Year do
  def leap?(y) do
    (rem(y, 4) == 0 and rem(y, 100) != 0) or rem(y, 400) == 0
  end
end

defmodule YearTest do
  use ExUnit.Case

  test "every fourth year", do: assert(Year.leap?(2028))

  test "centuries" do
    refute Year.leap?(1900)
    assert Year.leap?(2000)
  end
end

ExUnit.run()`,
      out: `Running ExUnit with seed: …

..
Finished in …
2 tests, 0 failures`,
    },
    'pl-projects': {
      note: 'An expense list: one pipe from the lines typed in to the sorted totals.',
      code: `rows =
  IO.stream()
  |> Enum.map(fn line ->
    [item, price] = String.split(line)
    {item, String.to_integer(price)}
  end)

totals =
  Enum.reduce(rows, %{}, fn {item, price}, acc ->
    Map.update(acc, item, price, &(&1 + price))
  end)

totals
|> Enum.sort_by(fn {_, sum} -> sum end, :desc)
|> Enum.each(fn {item, sum} ->
  left = String.pad_trailing(item, 6)
  right = sum |> Integer.to_string() |> String.pad_leading(4)
  IO.puts("#{left} #{right}")
end)

IO.puts("Total: #{totals |> Map.values() |> Enum.sum()}")`,
      in: `tea 10
bus 25
tea 20`,
      out: `tea      30
bus      25
Total: 55`,
    },
    'pl-next-language': {
      note: 'The trap: a list of numbers can be shown as text, `~c"…"`, when each number is also a letter.',
      code: `IO.inspect([1, 2, 3])
IO.inspect([104, 105])
IO.puts([104, 105] == ~c"hi")

IO.inspect([104, 105], charlists: :as_lists)
IO.puts("hi" == ~c"hi")`,
      out: `[1, 2, 3]
~c"hi"
true
[104, 105]
false`,
    },
    'pl-first-program': {
      note: 'One line is a whole program. `IO` is a module, and `puts` a function in it.',
      code: 'IO.puts("Hello, Nexora!")',
      out: 'Hello, Nexora!',
    },
    'pl-variables': {
      note: '`=` matches a name with a value. You may use the name again, but the old value itself never changes.',
      code: `name = "Asha"
age = 19
age = age + 1
IO.puts("#{name} is #{age}")

{low, high} = {2, 9}
IO.puts(high - low)
IO.inspect(is_integer(age))`,
      out: `Asha is 20
7
true`,
    },
    'pl-numbers': {
      note: '`/` always gives a decimal. `div` and `rem` are for whole numbers, which never overflow.',
      code: `IO.puts(7 / 2)
IO.puts(div(7, 2))
IO.puts(rem(-7, 3))
IO.puts(Integer.mod(-7, 3))
IO.puts(Integer.pow(2, 100))
IO.puts(0.1 + 0.2)`,
      out: `3.5
3
-1
2
1267650600228229401496703205376
0.30000000000000004`,
    },
    'pl-bits': {
      note: '`import Bitwise` first. The signs are three long: `&&&`, `|||`, `<<<`; xor is `bxor`.',
      code: `import Bitwise

a = 0b110
b = 0b011
IO.puts(Integer.to_string(a &&& b, 2))
IO.puts(Integer.to_string(a ||| b, 2))
IO.puts(Integer.to_string(bxor(a, b), 2))
IO.puts(1 <<< 4)`,
      out: `10
111
101
16`,
    },
    'pl-text': {
      note: `\`length\` counts what a reader sees as one letter, so नदी has two. \`?A\` is a letter's number.`,
      code: `word = "नदी"
IO.puts(String.length(word))
IO.puts(length(String.codepoints(word)))
IO.puts(byte_size(word))
IO.puts(?A)
IO.puts(<<98::utf8>>)
IO.puts(String.first("Elixir"))`,
      out: `2
3
9
65
b
E`,
    },
    'pl-input-output': {
      note: '`IO.gets` keeps the line end; `String.trim` cuts it off.',
      code: `name = IO.gets("") |> String.trim()

nums =
  IO.gets("")
  |> String.split()
  |> Enum.map(&String.to_integer/1)

IO.puts("Hello, #{name}!")
IO.puts("Sum: #{Enum.sum(nums)}")
IO.puts(:erlang.float_to_binary(hd(nums) / 2, decimals: 2))`,
      in: `Asha
3 4`,
      out: `Hello, Asha!
Sum: 7
1.50`,
    },
  },
}
export default elixir
