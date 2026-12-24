import type { AtlasLanguage } from '@/pages/learn-ink/languages/atlas'

const powershell: AtlasLanguage = {
  ready: true,
  version: 'PowerShell 7.5',
  line: 'A shell that passes objects along, not text. At home on Windows, runs everywhere.',
  about: {
    why: 'Shells passed plain text, so each command had to cut the facts out of it again. Since 2006 PowerShell passes whole objects instead.',
    use: 'Looking after Windows computers, Microsoft 365 and Azure, and automating office work.',
    not: 'Apps, websites or fast programs. It is slow, and made for looking after systems.',
  },
  docs: [
    { label: 'PowerShell documentation', href: 'https://learn.microsoft.com/en-us/powershell/scripting/' },
    { label: 'PowerShell practice and style', href: 'https://poshcode.gitbook.io/powershell-practice-and-style' },
    { label: 'Where PowerShell came from', href: 'https://learn.microsoft.com/en-us/powershell/scripting/overview' },
  ],
  stops: {
    'pl-arrays': {
      note: 'An array has a fixed size: `+=` builds a new one. To grow often, use a `List`.',
      code: `$nums = 3, 1, 4
$nums += 5
$nums[0], $nums[-1] -join " "
$nums.Count
$null -eq $nums[99]
$nums[1..2] -join " "

$list = [System.Collections.Generic.List[int]]::new()
$list.Add(7)
$list.Count`,
      out: `3 5
4
True
1 4
1`,
    },
    'pl-grids': {
      note: 'Arrays in an array. The comma in `,(…)` stops a row from melting into the big list.',
      code: `$grid = foreach ($r in 1..2) { , (@(0) * 3) }
$grid[0][1] = 5
foreach ($row in $grid) { $row -join " " }

$fixed = [int[,]]::new(2, 3)
$fixed[1, 2] = 9
$fixed.Length`,
      out: `0 5 0
0 0 0
6`,
    },
    'pl-strings': {
      note: '`-split`, `-join` and `-replace` are operators; the rest are .NET methods.',
      code: `$s = "red,green,blue"
$parts = $s -split ","
$parts.Count
$parts -join " | "
$s.Substring(4, 5)
$s.ToUpper()
$s -replace "red", "pink"
$s -like "*blue*"`,
      out: `3
red | green | blue
green
RED,GREEN,BLUE
pink,green,blue
True`,
    },
    'pl-maps-sets': {
      note: '`@{ }` is a map without order; `[ordered]@{ }` keeps yours.',
      code: `$counts = [ordered]@{}
foreach ($w in "tea", "milk", "tea") { $counts[$w] += 1 }

foreach ($w in $counts.Keys) { "\${w}: $($counts[$w])" }
$counts.Contains("sugar")

$seen = [System.Collections.Generic.HashSet[int]](1, 2, 2, 3)
$seen.Count`,
      out: `tea: 2
milk: 1
False
3`,
    },
    'pl-iteration': {
      note: 'The pipe hands over objects one by one. `$_` is the current one.',
      code: `1..4 |
    Where-Object { $_ % 2 -eq 0 } |
    ForEach-Object { $_ * $_ } |
    Measure-Object -Sum |
    ForEach-Object Sum

"pear", "fig", "banana" | Sort-Object Length`,
      out: `20
fig
pear
banana`,
    },
    'pl-conditions': {
      note: 'Comparisons are words: `-eq`, `-lt`, `-ge`. Text is compared without looking at capitals.',
      code: `$age = 16
$age -ge 13 -and $age -le 19
-not ($age -gt 18)
"Asha" -eq "ASHA"
"Asha" -ceq "ASHA"
if (-not "") { "empty text is false" }
if ("0") { "the text 0 is true" }
$null ?? "nobody"`,
      out: `True
True
True
False
empty text is false
the text 0 is true
nobody`,
    },
    'pl-if': {
      note: '`switch` tries every line that fits, so end with `break` when one is enough.',
      code: `$marks = 72
$grade = if ($marks -ge 90) { "A" }
elseif ($marks -ge 60) { "B" }
else { "C" }
$grade

switch ($marks) {
    { $_ -ge 60 } { "good" }
    { $_ -ge 40 } { "passed"; break }
    default { "try again" }
}`,
      out: `B
good
passed`,
    },
    'pl-loops': {
      note: '`1..3` is a list of numbers. In a pipe, `ForEach-Object` calls the item `$_`.',
      code: `foreach ($i in 1..3) { $i }

foreach ($n in 5..1) {
    if ($n -eq 4) { continue }
    if ($n -eq 2) { break }
    "n = $n"
}

$n = 20
while ($n -gt 3) { $n = [math]::Floor($n / 2) }
$n`,
      out: `1
2
3
n = 5
n = 3
2`,
    },
    'pl-patterns': {
      note: 'Text times a number repeats it. `-join` puts a row on one line.',
      code: `foreach ($row in 1..4) { "*" * $row }

foreach ($row in 1..3) {
    (1..$row) -join " "
}`,
      out: `*
**
***
****
1
1 2
1 2 3`,
    },
    'pl-debugging': {
      note: 'It draws a line under the exact place. Without strict mode, a wrong name is just empty.',
      code: `Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"
$price = 20
"total: $($price * 3)"
"total: $($pirce * 3)"`,
      out: 'total: 60',
      err: `InvalidOperation: main.ps1:5
Line |
   5 |  "total: $($pirce * 3)"
     |            ~~~~~~
     | The variable '$pirce' cannot be retrieved because it has not been set.`,
    },
    'pl-errors': {
      note: 'Many errors only print and go on. `-ErrorAction Stop` turns them into ones `catch` can catch.',
      code: `function Read-Age([string]$Text) {
    if ($Text -notmatch '^\\d+$') { throw "not a number: $Text" }
    [int]$Text
}

foreach ($text in "20", "abc") {
    try { Read-Age $text }
    catch { "Problem: $_" }
    finally { "checked $text" }
}

try { Get-Item nothing.txt -ErrorAction Stop }
catch { "no such file" }`,
      out: `20
checked 20
Problem: not a number: abc
checked abc
no such file`,
    },
    'pl-files': {
      note: '`Get-Content` gives the lines as a list. `Import-Csv` turns a table into objects.',
      code: `"first line", "second line" | Set-Content notes.txt
Add-Content notes.txt "third line"
Get-Content notes.txt | ForEach-Object { $_.ToUpper() }

"Name,Marks", "Asha,80" | Set-Content marks.csv
(Import-Csv marks.csv).Marks

Remove-Item notes.txt, marks.csv
Test-Path notes.txt`,
      out: `FIRST LINE
SECOND LINE
THIRD LINE
80
False`,
    },
    'pl-functions': {
      note: 'Names are Verb-Noun. Call without brackets or commas: `Get-Area 3 4`.',
      code: `function Get-Area([int]$Width, [int]$Height = 1) {
    $Width * $Height
}

function Get-MinMax([int[]]$Numbers) {
    $m = $Numbers | Measure-Object -Minimum -Maximum
    return $m.Minimum, $m.Maximum
}

Get-Area 3 4
Get-Area -Height 5 -Width 2
$low, $high = Get-MinMax 4, 9, 2
"$low to $high"`,
      out: `12
10
2 to 9`,
    },
    'pl-scope': {
      note: 'A function reads outside variables, but `=` inside makes a new one. A loop has no scope of its own.',
      code: `$total = 10
function Set-Total {
    $total = $total + 5
    "inside: $total"
}

Set-Total
"outside: $total"
foreach ($i in 1..3) { $last = $i }
"still here: $last"`,
      out: `inside: 15
outside: 10
still here: 3`,
    },
    'pl-passing': {
      note: 'A list or map is shared with the function. `+=` on an array makes a new one instead.',
      code: `function Add-Mark($List) { $List.Add(4) }
function Add-Copy($Array) { $Array += 4 }

$marks = [System.Collections.Generic.List[int]](1, 2, 3)
Add-Mark $marks
"$marks"

$array = 1, 2, 3
Add-Copy $array
"$array"`,
      out: `1 2 3 4
1 2 3`,
    },
    'pl-recursion': {
      note: 'Too large for a whole number turns into a decimal. `[bigint]` keeps every digit.',
      code: `function Get-Factorial($n) {
    if ($n -le 1) { return 1 }
    $n * (Get-Factorial ($n - 1))
}

Get-Factorial 5
Get-Factorial 25
(Get-Factorial ([bigint]25)).ToString()`,
      out: `120
1.5511210043331E+25
15511210043330985984000000`,
    },
    'pl-closures': {
      note: 'A block `{ }` is a value; `&` runs it. It takes variables along only with `GetNewClosure`.',
      code: `$double = { param($n) $n * 2 }
& $double 21

function New-Multiplier($Factor) {
    { param($n) $n * $Factor }.GetNewClosure()
}

$triple = New-Multiplier 3
& $triple 5
(1..3).ForEach({ $_ * 10 }) -join " "`,
      out: `42
15
10 20 30`,
    },
    'pl-memory': {
      note: '`=` shares an array or an object; `Clone` copies it. Unused ones are cleaned up for you.',
      code: `$a = 1, 2, 3
$b = $a
$c = $a.Clone()
$b[0] = 99
"$a"
"$c"
[object]::ReferenceEquals($a, $b)
[object]::ReferenceEquals($a, $c)`,
      out: `99 2 3
1 2 3
True
False`,
    },
    'pl-structs': {
      note: '`[pscustomobject]` makes a record on the spot. Commands print and sort such records.',
      code: `$asha = [pscustomobject]@{ Name = "Asha"; Marks = 72 }
$asha.Marks += 8
"$($asha.Name): $($asha.Marks)"

enum Level { Beginner; Expert }
class Student {
    [string]$Name
    [Level]$Level
}
$ravi = [Student]@{ Name = "Ravi"; Level = "Expert" }
$ravi.Level
[int]$ravi.Level`,
      out: `Asha: 80
Expert
1`,
    },
    'pl-modules': {
      note: 'A module is a `.psm1` file. `Export-ModuleMember` says which names go out.',
      code: `Import-Module ./Greeting.psm1

Get-Greeting "Asha"
(Get-Command -Module Greeting).Name`,
      files: [{ name: 'Greeting.psm1', code: `function Get-Greeting([string]$Name) {
    "$(Get-Word), $Name!"
}

function Get-Word { "Hello" }

Export-ModuleMember -Function Get-Greeting` }],
      out: `Hello, Asha!
Get-Greeting`,
    },
    'pl-testing': {
      note: 'Pester is the usual tool, installed apart. A small table of cases works without it.',
      code: `function Test-LeapYear([int]$Year) {
    $Year % 4 -eq 0 -and $Year % 100 -ne 0 -or
    $Year % 400 -eq 0
}

$cases = [ordered]@{
    "2028" = $true; "1900" = $false; "2000" = $true
}
foreach ($year in $cases.Keys) {
    if ((Test-LeapYear $year) -ne $cases[$year]) {
        throw "wrong for $year"
    }
}
"$($cases.Count) tests passed"`,
      out: '3 tests passed',
    },
    'pl-projects': {
      note: 'An expense list: `Group-Object` collects, `Measure-Object` adds up, no loop to write.',
      code: `$rows = [Console]::In.ReadToEnd().Trim() -split "\\r?\\n" |
    ForEach-Object {
        $item, $price = $_ -split " "
        [pscustomobject]@{ Item = $item; Price = [int]$price }
    }

$rows | Group-Object Item |
    ForEach-Object {
        $sum = ($_.Group | Measure-Object Price -Sum).Sum
        [pscustomobject]@{ Item = $_.Name; Sum = $sum }
    } |
    Sort-Object Sum -Descending |
    ForEach-Object { "{0,-6} {1,4}" -f $_.Item, $_.Sum }

"Total: $(($rows | Measure-Object Price -Sum).Sum)"`,
      in: `tea 10
bus 25
tea 20`,
      out: `tea      30
bus      25
Total: 55`,
    },
    'pl-next-language': {
      note: 'The trap: a function returns every value it leaves standing, not only what follows `return`.',
      code: `function Get-Sum($a, $b) {
    "adding"
    return $a + $b
}

$result = Get-Sum 2 3
$result.Count
$result[0]
$result[1]`,
      out: `2
adding
5`,
    },
    'pl-first-program': {
      note: 'A value standing alone is printed. `Write-Output` does the same with a name.',
      code: `"Hello, Nexora!"
Write-Output "Hello again"`,
      out: `Hello, Nexora!
Hello again`,
    },
    'pl-variables': {
      note: 'Every variable starts with `$`. A type in front, like `[int]`, keeps other kinds out.',
      code: `$name = "Asha"
$age = 19
$age += 1
"$name is $age"
$age.GetType().Name

$age = "twenty"
$age.GetType().Name
[int]$marks = "72"
$marks + 1`,
      out: `Asha is 20
Int32
String
73`,
    },
    'pl-numbers': {
      note: `\`/\` gives a decimal when it has to. \`[int]\` rounds to the nearest number, it doesn't cut.`,
      code: `7 / 2
6 / 2
[math]::Floor(7 / 2)
[int]3.7
-7 % 3
[math]::Pow(2, 10)
[int]::MaxValue + 1`,
      out: `3.5
3
3
4
-1
1024
2147483648`,
    },
    'pl-bits': {
      note: 'Words, not signs: `-band`, `-bor`, `-bxor`, `-shl`.',
      code: `$a = 6
$b = 3
$a -band $b
$a -bor $b
$a -bxor $b
1 -shl 4
[Convert]::ToString(6, 2)`,
      out: `2
7
5
16
110`,
    },
    'pl-text': {
      note: 'Text is .NET text: `Length` counts UTF-16 pieces. The escape sign is the backtick, not `\\`.',
      code: `$word = "नदी"
$word.Length
[Text.Encoding]::UTF8.GetByteCount($word)
[int][char]"A"
[char]98
"PowerShell"[0]
"one\`ntwo"`,
      out: `3
9
65
b
P
one
two`,
    },
    'pl-input-output': {
      note: '`Read-Host` asks a person. For text piped in from outside, read the console.',
      code: `$name = [Console]::ReadLine()
$a, $b = [int[]]([Console]::ReadLine() -split " ")
"Hello, \${name}!"
"Sum: $($a + $b)"
"{0:F2}" -f ($a / 2)`,
      in: `Asha
3 4`,
      out: `Hello, Asha!
Sum: 7
1.50`,
    },
  },
}
export default powershell
