import type { AtlasLanguage } from '@/pages/learn-ink/languages/atlas'

const tcl: AtlasLanguage = {
  ready: true,
  version: 'Tcl 8.6',
  line: 'Every line is a command and its words, and every value can be read as text.',
  about: {
    why: `John Ousterhout's chip design tools each had their own weak command language. In 1988 he began one that every tool could use.`,
    use: 'Chip design programs such as Vivado, windows made with Tk, and many of the tests of SQLite.',
    not: 'Heavy calculation and very large programs: it is slower than most, and many mistakes show only when the line runs.',
  },
  docs: [
    { label: 'Tcl 8.6 commands', href: 'https://www.tcl-lang.org/man/tcl8.6/TclCmd/contents.htm' },
    { label: 'Tcl tutorial', href: 'https://www.tcl-lang.org/man/tcl8.5/tutorial/tcltutorial.html' },
    { label: 'Where Tcl came from', href: 'https://web.stanford.edu/~ouster/cgi-bin/tclHistory.php' },
  ],
  stops: {
    'pl-arrays': {
      note: 'A list is words with spaces between them. `lappend` changes the variable, so give it the bare name.',
      code: `set nums {3 1 4}
lappend nums 1 5
puts $nums
puts [lindex $nums 0]
puts [lindex $nums end]
puts [llength $nums]
puts [lrange $nums 1 2]
lset nums 0 10
puts $nums
puts [lsort -integer $nums]`,
      out: `3 1 4 1 5
3
5
5
1 4
10 1 4 1 5
1 1 4 5 10`,
    },
    'pl-grids': {
      note: 'A grid is a list of lists. `lindex` and `lset` take the row and then the column.',
      code: `set grid {{0 0 0} {0 0 0}}
lset grid 0 1 5
foreach row $grid {
    puts $row
}
puts [lindex $grid 0 1]
puts [llength $grid]`,
      out: `0 5 0
0 0 0
5
2`,
    },
    'pl-strings': {
      note: '`string range` includes both ends. `split` makes a list of text, `join` makes text of a list.',
      code: `set s "red,green,blue"
puts [split $s ","]
puts [string range $s 4 8]
puts [string toupper $s]
puts [string map {red pink} $s]
puts [string first "green" $s]
puts [string match "*blue" $s]
puts [join {a b c} "-"]
append s ",white"
puts $s`,
      out: `red green blue
green
RED,GREEN,BLUE
pink,green,blue
4
1
a-b-c
red,green,blue,white`,
    },
    'pl-maps-sets': {
      note: 'A map is a `dict`, and it keeps the order you added things in. A sorted list without doubles is a set.',
      code: `set counts [dict create]
foreach w {tea milk tea} {
    dict incr counts $w
}
puts $counts
puts [dict get $counts tea]
puts [dict exists $counts sugar]

dict for {item count} $counts {
    puts "$item: $count"
}
puts [lsort -unique {3 1 2 2}]`,
      out: `tea 2 milk 1
2
0
tea: 2
milk: 1
1 2 3`,
    },
    'pl-iteration': {
      note: '`foreach` can walk through two lists at once. `lmap` builds a new list, and `continue` leaves one out.',
      code: `set squares [lmap n {1 2 3 4} {
    if {$n % 2} continue
    expr {$n * $n}
}]
puts $squares
puts [tcl::mathop::+ {*}$squares]

foreach i {0 1} item {a b} {
    puts "$i $item"
}`,
      out: `4 16
20
0 a
1 b`,
    },
    'pl-conditions': {
      note: '`==` is for numbers, `eq` and `ne` for text. True is 1, false is 0.',
      code: `set age 16
puts [expr {$age >= 13 && $age <= 19}]
puts [expr {$age != 18}]
puts [expr {!($age == 16)}]

set name ""
if {$name eq ""} {
    puts "nobody"
}
puts [expr {"b" in {a b c}}]`,
      out: `1
1
0
nobody
1`,
    },
    'pl-if': {
      note: 'The opening brace has to stay on the line of `if` and `else`: it is a word of that command.',
      code: `set marks 72
if {$marks >= 90} {
    puts "A"
} elseif {$marks >= 60} {
    puts "B"
} else {
    puts "C"
}

set day "sun"
switch $day {
    sat -
    sun { puts "weekend" }
    default { puts "workday" }
}`,
      out: `B
weekend`,
    },
    'pl-loops': {
      note: '`foreach` goes through a list. `for` has four parts in braces: start, test, next, body.',
      code: `for {set i 1} {$i <= 3} {incr i} {
    puts $i
}

foreach n {1 2 3 4 5} {
    if {$n == 2} continue
    if {$n == 4} break
    puts "n = $n"
}

set n 20
while {$n > 3} {
    set n [expr {$n / 2}]
}
puts $n`,
      out: `1
2
3
n = 1
n = 3
2`,
    },
    'pl-patterns': {
      note: '`string repeat` repeats text; `puts -nonewline` stays on the line.',
      code: `for {set row 1} {$row <= 4} {incr row} {
    puts [string repeat "*" $row]
}

for {set row 1} {$row <= 3} {incr row} {
    for {set col 1} {$col <= $row} {incr col} {
        puts -nonewline "$col "
    }
    puts ""
}`,
      out: `*
**
***
****
1 
1 2 
1 2 3 `,
    },
    'pl-debugging': {
      note: 'The first line says what went wrong; the lines below lead from there out to your file.',
      code: `proc total {a b} {
    return [expr {$a + $b}]
}

puts [total 10 20]
puts [total 10 "twenty"]`,
      out: '30',
      err: `can't use non-numeric string as operand of "+"
    while executing
"expr {$a + $b}"
    (procedure "total" line 2)
    invoked from within
"total 10 "twenty""
    invoked from within
"puts [total 10 "twenty"]"
    (file "main.tcl" line 6)`,
    },
    'pl-errors': {
      note: '`throw` gives an error a kind, and `trap` catches that kind. `on error` would catch any; `finally` runs at the end.',
      code: `proc read_age {text} {
    if {![string is integer -strict $text]} {
        throw {AGE BAD} "not a number: $text"
    }
    return $text
}

foreach text {20 abc} {
    try {
        puts [read_age $text]
    } trap {AGE BAD} {message} {
        puts "Problem: $message"
    } finally {
        puts "checked $text"
    }
}`,
      out: `20
checked 20
Problem: not a number: abc
checked abc`,
    },
    'pl-files': {
      note: '`open` gives a channel; `puts` and `gets` take it as their first word. Close it yourself.',
      code: `set out [open "notes.txt" w]
puts $out "first line"
puts $out "second line"
close $out

set in [open "notes.txt"]
try {
    while {[gets $in line] >= 0} {
        puts [string toupper $line]
    }
} finally {
    close $in
}

file delete "notes.txt"
puts [file exists "notes.txt"]`,
      out: `FIRST LINE
SECOND LINE
0`,
    },
    'pl-functions': {
      note: '`proc` takes a name, a list of arguments and a body. Call it without brackets: `area 3 4`.',
      code: `proc area {width {height 1}} {
    return [expr {$width * $height}]
}

proc total {args} {
    set sum 0
    foreach n $args { incr sum $n }
    return $sum
}

puts [area 3 4]
puts [area 3]
puts [total 1 2 3]`,
      out: `12
3
6`,
    },
    'pl-scope': {
      note: `A \`proc\` doesn't see the variables outside it, unless it asks with \`global\`.`,
      code: `set total 10

proc look {} {
    return [info exists total]
}

proc add {n} {
    global total
    incr total $n
}

puts [look]
add 5
puts $total`,
      out: `0
15`,
    },
    'pl-passing': {
      note: 'A `proc` gets a copy. To change yours, give it the name, without `$`, and use `upvar`.',
      code: `proc change_copy {items} {
    lappend items 4
    return $items
}

proc add_item {name} {
    upvar $name items
    lappend items 4
}

set numbers {1 2 3}
puts [change_copy $numbers]
puts $numbers
add_item numbers
puts $numbers`,
      out: `1 2 3 4
1 2 3
1 2 3 4`,
    },
    'pl-recursion': {
      note: 'Whole numbers grow as needed, so 25! is exact. The depth is limited, to 1000 calls at first.',
      code: `proc factorial {n} {
    if {$n <= 1} {
        return 1
    }
    return [expr {$n * [factorial [expr {$n - 1}]]}]
}

puts [factorial 5]
puts [factorial 25]
puts [interp recursionlimit {}]`,
      out: `120
15511210043330985984000000
1000`,
    },
    'pl-closures': {
      note: '`apply` runs a function without a name. It takes no variables along; a coroutine keeps its own.',
      code: `set double {n {expr {$n * 2}}}
puts [apply $double 5]

proc counter {} {
    set count 0
    while 1 {
        yield $count
        incr count
    }
}

coroutine tick counter
tick
tick
puts [tick]`,
      out: `10
3`,
    },
    'pl-memory': {
      note: 'Every value behaves like a copy, so `b` never changes `a`. Tcl copies only when it must.',
      code: `set a {1 2 3}
set b $a
lappend b 4
puts $a
puts $b

unset b
puts [info exists b]`,
      out: `1 2 3
1 2 3 4
0`,
    },
    'pl-structs': {
      note: 'A `dict` is the usual record, and `dict set` changes one field. `oo::class` makes real classes.',
      code: `set asha [dict create name "Asha" level beginner]
set later $asha
dict set later level expert

puts [dict get $asha level]
puts [dict get $later level]
puts [dict keys $later]

dict with later {
    puts "$name, $level"
}`,
      out: `beginner
expert
name level
Asha, expert`,
    },
    'pl-modules': {
      note: '`source` runs another file. A namespace keeps its names apart: `greeting::hello`.',
      code: `source greeting.tcl

puts [greeting::hello "Asha"]
puts [lsort {pear apple}]`,
      files: [{ name: 'greeting.tcl', code: `namespace eval greeting {
    variable word "Hello"

    proc hello {name} {
        variable word
        return "$word, $name!"
    }
}` }],
      out: `Hello, Asha!
apple pear`,
    },
    'pl-testing': {
      note: '`tcltest` comes with Tcl. Each test has a name, a line about it, a script and the expected result.',
      code: `package require tcltest
namespace import tcltest::*

proc leap {y} {
    expr {($y % 4 == 0 && $y % 100 != 0) || $y % 400 == 0}
}

test leap-1 "every fourth year" { leap 2028 } 1
test leap-2 "not 1900" { leap 1900 } 0
test leap-3 "2000 is one" { leap 2000 } 1

cleanupTests`,
      out: 'main.tcl:	Total	3	Passed	3	Skipped	0	Failed	0',
    },
    'pl-projects': {
      note: 'An expense list: `dict incr` adds up, `lsort -stride 2` sorts the pairs by their sum.',
      code: `set totals [dict create]
while {[gets stdin line] >= 0} {
    lassign $line item price
    dict incr totals $item $price
}

set rows [lsort -stride 2 -index 1 -integer -decreasing $totals]
foreach {item sum} $rows {
    puts [format "%-6s %4d" $item $sum]
}

set sums [dict values $totals]
puts "Total: [tcl::mathop::+ {*}$sums]"`,
      in: `tea 10
bus 25
tea 20`,
      out: `tea      30
bus      25
Total: 55`,
    },
    'pl-next-language': {
      note: 'The trap: outside `expr`, `1 + 2` is only text. And `"1.0" == "1"` compares numbers; `eq` compares text.',
      code: `set sum "1 + 2"
puts $sum
puts [expr $sum]

puts [expr {"1.0" == "1"}]
puts [expr {"1.0" eq "1"}]`,
      out: `1 + 2
3
1
0`,
    },
    'pl-first-program': {
      note: 'A command, then its words, with spaces between them. No brackets and no semicolons.',
      code: 'puts "Hello, Nexora!"',
      out: 'Hello, Nexora!',
    },
    'pl-variables': {
      note: '`set` gives a value, and `$` reads it. The first word names the variable, so it has no `$`.',
      code: `set name "Asha"
set age 19
incr age
puts "$name is $age"

set next [expr {$age + 1}]
puts $next
puts [string is integer $age]`,
      out: `Asha is 20
21
1`,
    },
    'pl-numbers': {
      note: 'Sums happen only inside `expr {…}`. Whole numbers round down and never overflow.',
      code: `puts [expr {7 / 2}]
puts [expr {-7 / 2}]
puts [expr {-7 % 3}]
puts [expr {7 / 2.0}]
puts [expr {2 ** 100}]
puts [expr {0.1 + 0.2}]`,
      out: `3
-4
2
3.5
1267650600228229401496703205376
0.30000000000000004`,
    },
    'pl-bits': {
      note: 'The usual signs, inside `expr`. `%b` in a format prints binary.',
      code: `set a 0b110
set b 0b011
puts [format %b [expr {$a & $b}]]
puts [format %b [expr {$a | $b}]]
puts [format %b [expr {$a ^ $b}]]
puts [expr {1 << 4}]`,
      out: `10
111
101
16`,
    },
    'pl-text': {
      note: '`string` is one command with many jobs: its first word says which. It counts characters.',
      code: `set word "नदी"
puts [string length $word]
puts [string length [encoding convertto utf-8 $word]]
puts [scan "A" %c]
puts [format %c 98]
puts [string index "Tcl" 0]
puts [string index "Tcl" end]`,
      out: `3
9
65
b
T
l`,
    },
    'pl-input-output': {
      note: '`gets stdin` reads one line without its line end. `lassign` deals a list out to names.',
      code: `set name [gets stdin]
lassign [gets stdin] a b
puts "Hello, $name!"
puts "Sum: [expr {$a + $b}]"
puts -nonewline "Half: "
puts [format %.2f [expr {$a / 2.0}]]`,
      in: `Asha
3 4`,
      out: `Hello, Asha!
Sum: 7
Half: 1.50`,
    },
  },
}
export default tcl
