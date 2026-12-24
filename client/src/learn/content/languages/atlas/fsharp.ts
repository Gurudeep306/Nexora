import type { AtlasLanguage } from '@/pages/learn-ink/languages/atlas'

const fsharp: AtlasLanguage = {
  ready: true,
  version: 'F# 9.0',
  line: `Functions first, on .NET: values that don't change and types you rarely write.`,
  about: {
    why: 'Don Syme at Microsoft Research wanted many more programmers to use typed functional code. In 2002 he brought the ideas of OCaml to .NET.',
    use: 'Finance, data work, and rules that must not be wrong, often beside C# programs.',
    not: 'When you need many examples or a large team. On .NET, most of both use C#.',
  },
  docs: [
    { label: 'F# documentation', href: 'https://learn.microsoft.com/en-us/dotnet/fsharp/' },
    { label: 'F# style guide', href: 'https://learn.microsoft.com/en-us/dotnet/fsharp/style-guide/' },
    { label: 'Where F# came from', href: 'https://fsharp.org/history/hopl-final/hopl-fsharp.pdf' },
  ],
  stops: {
    'pl-arrays': {
      note: '`;` separates items. `::` gives a new list with one more in front. An array keeps its size, but its items can change.',
      code: `let nums = [ 3; 1; 4 ]
let more = 9 :: nums
printfn "%A" more
printfn "%d %d" nums[0] (List.last nums)
printfn "%A" (List.tryItem 99 nums)

let array = [| 1..5 |]
array[0] <- 10
printfn "%A" array
printfn "%A" array[1..2]
printfn "%d" array.Length`,
      out: `[9; 3; 1; 4]
3 4
None
[|10; 2; 3; 4; 5|]
[|2; 3|]
5`,
    },
    'pl-grids': {
      note: '`Array2D` is a real grid: one block, read with `grid[row, column]`.',
      code: `let grid = Array2D.create 2 3 0
grid[0, 1] <- 5
printfn "%A" grid
printfn "%d x %d" (Array2D.length1 grid) (Array2D.length2 grid)

let table = Array2D.init 2 3 (fun r c -> r * 10 + c)
printfn "%A" table[1, *]`,
      out: `[[0; 5; 0]
 [0; 0; 0]]
2 x 3
[|10; 11; 12|]`,
    },
    'pl-strings': {
      note: `The methods are .NET's; \`String\` adds functions that fit a pipe. Strings never change.`,
      code: `let s = "red,green,blue"
printfn "%A" (s.Split ',')
printfn "%s" s[4..8]
printfn "%s" (s.ToUpper())
printfn "%s" (s.Replace("red", "pink"))
printfn "%b" (s.Contains "blue")
[ "a"; "b" ] |> String.concat "-" |> printfn "%s"`,
      out: `[|"red"; "green"; "blue"|]
green
RED,GREEN,BLUE
pink,green,blue
true
a-b`,
    },
    'pl-maps-sets': {
      note: `\`Map\` and \`Set\` can't change and are kept sorted. Adding gives a new one.`,
      code: `let counts = [ "tea"; "milk"; "tea" ] |> List.countBy id |> Map
printfn "%A" counts
printfn "%d" counts["tea"]
printfn "%A" (counts |> Map.tryFind "sugar")

let more = counts |> Map.add "bus" 1
printfn "%d %d" more.Count counts.Count
printfn "%A" (set [ 3; 1; 2; 2 ])`,
      out: `map [("milk", 1); ("tea", 2)]
2
None
3 2
set [1; 2; 3]`,
    },
    'pl-iteration': {
      note: '`|>` hands a value to the next function, so a chain reads from top to bottom.',
      code: `[ 1; 2; 3; 4 ]
|> List.filter (fun n -> n % 2 = 0)
|> List.map (fun n -> n * n)
|> List.sum
|> printfn "%d"

printfn "%d" (List.fold (*) 1 [ 1; 2; 3; 4 ])
printfn "%A" [ for n in 1..4 do if n > 2 then n * 10 ]
[ "a"; "b" ] |> List.iteri (printfn "%d %s")`,
      out: `20
24
[30; 40]
0 a
1 b`,
    },
    'pl-conditions': {
      note: 'One `=` compares, `<>` is not equal. Only a real `bool` is a condition.',
      code: `let age = 16
printfn "%b" (age >= 13 && age <= 19)
printfn "%b" (age <> 18)
printfn "%b" (not (age = 16))

let name: string option = None
printfn "%s" (name |> Option.defaultValue "nobody")`,
      out: `true
true
false
nobody`,
    },
    'pl-if': {
      note: '`if` and `match` give back a value. The compiler warns when a `match` forgets a case.',
      code: `let marks = 72
let result = if marks >= 40 then "pass" else "fail"
printfn "%s" result

let grade =
    match marks with
    | m when m >= 90 -> "A"
    | m when m >= 60 -> "B"
    | _ -> "C"

printfn "%s" grade`,
      out: `pass
B`,
    },
    'pl-loops': {
      note: 'No `break` and no `continue`. Choose the items before the loop instead.',
      code: `for i in 1..3 do
    printfn "%d" i

for n in Seq.takeWhile (fun n -> n > 2) [ 5 .. -1 .. 1 ] do
    if n <> 4 then
        printfn "n = %d" n

let mutable n = 20
while n > 3 do
    n <- n / 2
printfn "%d" n`,
      out: `1
2
3
n = 5
n = 3
2`,
    },
    'pl-patterns': {
      note: '`String.replicate` repeats text. How far a line is indented says what belongs to the loop.',
      code: `for row in 1..4 do
    printfn "%s" (String.replicate row "*")

for row in 1..3 do
    for col in 1..row do
        printf "%d " col
    printfn ""`,
      out: `*
**
***
****
1 
1 2 
1 2 3 `,
    },
    'pl-debugging': {
      note: 'The numbers are line and column: `(4,27)`. Types are checked first, so nothing runs.',
      code: `let total (prices: int list) = List.sum prices

printfn "%d" (total [ 10; 20 ])
printfn "%d" (total [ 10; "20" ])`,
      err: `main.fsx(4,27): error FS0001: All elements of a list must be implicitly convertible to the type of the first element, which here is 'int'. This element has type 'string'.`,
    },
    'pl-errors': {
      note: '`failwith` throws, `with` catches. Often a `Result` or `Option` says it without an exception.',
      code: `let readAge (text: string) =
    match System.Int32.TryParse text with
    | true, age -> age
    | _ -> failwith $"not a number: {text}"

for text in [ "20"; "abc" ] do
    try
        printfn "%d" (readAge text)
    with e ->
        printfn "Problem: %s" e.Message`,
      out: `20
Problem: not a number: abc`,
    },
    'pl-files': {
      note: '`use` is a `let` that closes the file at the end of its block, also after an error.',
      code: `open System.IO

let writeNotes () =
    use out = new StreamWriter("notes.txt")
    out.WriteLine "first line"
    out.WriteLine "second line"

writeNotes ()
for line in File.ReadLines "notes.txt" do
    printfn "%s" (line.ToUpper())

File.Delete "notes.txt"
printfn "%b" (File.Exists "notes.txt")`,
      out: `FIRST LINE
SECOND LINE
false`,
    },
    'pl-functions': {
      note: '`let` makes functions too. Give fewer arguments and you get a new function for the rest.',
      code: `let area width height = width * height
let square side = area side side
let strip = area 1

let minMax nums = List.min nums, List.max nums

printfn "%d" (area 3 4)
printfn "%d" (square 5)
printfn "%d" (strip 7)
let low, high = minMax [ 4; 9; 2 ]
printfn "%d to %d" low high`,
      out: `12
25
7
2 to 9`,
    },
    'pl-scope': {
      note: `A second \`let\` with the same name hides the first one; it doesn't change it.`,
      code: `let total = 10

let change () =
    let total = 99
    let total = total + 1
    total

printfn "%d" (change ())
printfn "%d" total`,
      out: `100
10`,
    },
    'pl-passing': {
      note: `Lists can't change, so sharing them is safe. Arrays are shared, and they can.`,
      code: `let addItem list = list @ [ 4 ]
let setFirst (array: int[]) = array[0] <- 99

let numbers = [ 1; 2; 3 ]
printfn "%A" (addItem numbers)
printfn "%A" numbers

let array = [| 1; 2; 3 |]
setFirst array
printfn "%A" array`,
      out: `[1; 2; 3; 4]
[1; 2; 3]
[|99; 2; 3|]`,
    },
    'pl-recursion': {
      note: 'A function that calls itself needs the word `rec`. `I` at the end makes a big integer.',
      code: `let rec factorial n =
    if n <= 1I then 1I else n * factorial (n - 1I)

let rec sum list =
    match list with
    | [] -> 0
    | first :: rest -> first + sum rest

printfn "%A" (factorial 5I)
printfn "%A" (factorial 25I)
printfn "%d" (sum [ 1; 2; 3; 4 ])`,
      out: `120
15511210043330985984000000
10`,
    },
    'pl-closures': {
      note: `\`fun n -> n * 2\` is a value. A \`mutable\` can't be taken along; a \`ref\` can.`,
      code: `let counter () =
    let count = ref 0
    fun () ->
        count.Value <- count.Value + 1
        count.Value

let tick = counter ()
tick () |> ignore
tick () |> ignore
printfn "%d" (tick ())

let double = fun n -> n * 2
let addOne n = n + 1
printfn "%d" ((double >> addOne) 5)`,
      out: `3
11`,
    },
    'pl-memory': {
      note: '`=` compares the values, also of lists. .NET cleans up what nobody uses any more.',
      code: `let a = [| 1; 2; 3 |]
let b = a
let c = Array.copy a
b[0] <- 99
printfn "%A %A" a c

printfn "%b" ([ 1; 2 ] = [ 1; 2 ])
printfn "%b" (obj.ReferenceEquals(a, b))
printfn "%b" (obj.ReferenceEquals(a, c))`,
      out: `[|99; 2; 3|] [|1; 2; 3|]
true
true
false`,
    },
    'pl-structs': {
      note: `A record can't change: \`with\` makes a changed copy. Each case of a union can carry its own data.`,
      code: `type Level =
    | Beginner
    | Expert of years: int

type Student = { Name: string; Level: Level }

let asha = { Name = "Asha"; Level = Beginner }
let later = { asha with Level = Expert 5 }

match later.Level with
| Beginner -> printfn "new"
| Expert years -> printfn "%s, %d years" later.Name years

printfn "%b" (asha = { Name = "Asha"; Level = Beginner })`,
      out: `Asha, 5 years
true`,
    },
    'pl-modules': {
      note: 'A module groups functions. In a script, `#load` brings in the file; a project lists its files in order.',
      code: `#load "Greeting.fsx"
open Greeting

printfn "%s" (hello "Asha")
printfn "%d" (List.max [ 3; 9; 4 ])`,
      files: [{ name: 'Greeting.fsx', code: `module Greeting

let private word = "Hello"
let hello name = $"{word}, {name}!"` }],
      out: `Hello, Asha!
9`,
    },
    'pl-testing': {
      note: 'Expecto and xUnit are the usual tools, installed apart. A list of cases works without them.',
      code: `let isLeap year =
    year % 4 = 0 && year % 100 <> 0 || year % 400 = 0

let cases = [ 2028, true; 1900, false; 2000, true ]

for year, expected in cases do
    if isLeap year <> expected then
        failwith $"wrong for {year}"

printfn "%d tests passed" cases.Length`,
      out: '3 tests passed',
    },
    'pl-projects': {
      note: 'An expense list: one pipe from the lines typed in to the sorted totals.',
      code: `let rows =
    Seq.initInfinite (fun _ -> stdin.ReadLine())
    |> Seq.takeWhile (fun line -> not (isNull line))
    |> Seq.map (fun line ->
        let parts = line.Split ' '
        parts[0], int parts[1])
    |> Seq.toArray

rows
|> Array.groupBy fst
|> Array.map (fun (item, all) -> item, Array.sumBy snd all)
|> Array.sortByDescending snd
|> Array.iter (fun (item, sum) -> printfn "%-6s %4d" item sum)

printfn "Total: %d" (Array.sumBy snd rows)`,
      in: `tea 10
bus 25
tea 20`,
      out: `tea      30
bus      25
Total: 55`,
    },
    'pl-next-language': {
      note: 'The trap: `=` compares and `<-` assigns. A line with `=` alone changes nothing.',
      code: `let mutable stock = 5
let same = (stock = 4)
printfn "%b" same
printfn "%d" stock

stock <- 4
printfn "%d" stock`,
      out: `false
5
4`,
    },
    'pl-first-program': {
      note: 'One line is a whole program. Arguments follow the name, with spaces and no brackets.',
      code: 'printfn "Hello, Nexora!"',
      out: 'Hello, Nexora!',
    },
    'pl-variables': {
      note: '`let` gives a value a name for good. To change it later, say `mutable` and use `<-`.',
      code: `let name = "Asha"
let mutable age = 19
age <- age + 1
printfn $"{name} is {age}"

let next = age + 1
printfn "%d" next
printfn "%s" (age.GetType().Name)`,
      out: `Asha is 20
21
Int32`,
    },
    'pl-numbers': {
      note: `Whole and decimal numbers don't mix: turn one into the other first.`,
      code: `printfn "%d" (7 / 2)
printfn "%g" (7.0 / 2.0)
printfn "%g" (float 7 / 2.0)
printfn "%d" (-7 % 3)
printfn "%d" (System.Int32.MaxValue + 1)
printfn "%A" (2I ** 100)
printfn "%b" (0.1 + 0.2 = 0.3)`,
      out: `3
3.5
3.5
-1
-2147483648
1267650600228229401496703205376
false`,
    },
    'pl-bits': {
      note: 'Three signs each: `&&&`, `|||`, `^^^`, `<<<`. `%B` prints binary.',
      code: `let a = 0b110
let b = 0b011
printfn "%B" (a &&& b)
printfn "%B" (a ||| b)
printfn "%B" (a ^^^ b)
printfn "%d" (1 <<< 4)`,
      out: `10
111
101
16`,
    },
    'pl-text': {
      note: 'Text is .NET text: `Length` counts UTF-16 pieces. Single quotes make one `char`.',
      code: `let word = "नदी"
printfn "%d" word.Length
printfn "%d" (System.Text.Encoding.UTF8.GetByteCount word)
printfn "%d" (int 'A')
printfn "%c" (char 98)
printfn "%s" word[0..0]`,
      out: `3
9
65
b
न`,
    },
    'pl-input-output': {
      note: '`stdin.ReadLine()` reads a line. `%s`, `%d` and `%f` are checked against the values.',
      code: `let name = stdin.ReadLine()
let nums = stdin.ReadLine().Split ' ' |> Array.map int
printfn "Hello, %s!" name
printf "Sum: %d\\n" (Array.sum nums)
printfn "%.2f" (float nums[0] / 2.0)`,
      in: `Asha
3 4`,
      out: `Hello, Asha!
Sum: 7
1.50`,
    },
  },
}
export default fsharp
