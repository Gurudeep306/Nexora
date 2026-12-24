import type { AtlasLanguage } from '@/pages/learn-ink/languages/atlas'

const groovy: AtlasLanguage = {
  ready: true,
  version: 'Groovy 4.0',
  line: 'Java with less to write. Gradle builds and Jenkins pipelines are written in it.',
  about: {
    why: 'Simple jobs took many lines in Java. In 2003 James Strachan wanted a language as light as Ruby, but close to Java.',
    use: 'Gradle build files, Jenkins pipelines, and tests with Spock.',
    not: 'New Android or server projects. Kotlin has mostly taken that place, in Gradle too.',
  },
  docs: [
    { label: 'Groovy documentation', href: 'https://groovy-lang.org/documentation.html' },
    { label: 'Groovy style guide', href: 'https://groovy-lang.org/style-guide.html' },
    { label: 'Where Groovy came from', href: 'https://hopl4.sigplan.org/details/hopl-4-papers/8/A-history-of-the-Groovy-programming-language' },
  ],
  stops: {
    'pl-arrays': {
      note: '`[ ]` makes a growing list. Past the end is `null`. `pop` takes the first item, `removeLast` the last.',
      code: `def nums = [3, 1, 4]
nums << 5
println nums[0] + nums[-1]
println nums.size()
println nums[99]
println nums[1..2]
println nums.pop()
println nums
println nums - 1`,
      out: `8
4
null
[1, 4]
3
[1, 4, 5]
[4, 5]`,
    },
    'pl-grids': {
      note: 'Make each row in a block. `[[0, 0]] * 2` would put the same row in twice.',
      code: `def grid = (1..2).collect { [0] * 3 }
grid[0][1] = 5
grid.each { println it.join(' ') }

def shared = [[0, 0]] * 2
shared[0][0] = 9
println shared
println grid.transpose()`,
      out: `0 5 0
0 0 0
[[9, 0], [9, 0]]
[[0, 0], [5, 0], [0, 0]]`,
    },
    'pl-strings': {
      note: `Java's strings with more signs: a range cuts, \`-\` takes something out.`,
      code: `def s = 'red,green,blue'
println s.split(',').toList()
println s[4..8]
println s.toUpperCase()
println s.replace('red', 'pink')
println s.contains('blue')
println s - 'red,'
println(s ==~ /[a-z,]+/)`,
      out: `[red, green, blue]
green
RED,GREEN,BLUE
pink,green,blue
true
green,blue
true`,
    },
    'pl-maps-sets': {
      note: '`[key: value]` is a map in the order you added things. `withDefault` fills in what is missing.',
      code: `def counts = [:].withDefault { 0 }
['tea', 'milk', 'tea'].each { counts[it] += 1 }
println counts
println counts.tea
println counts.containsKey('sugar')

def seen = [1, 2, 2, 3] as Set
println seen.size()`,
      out: `[tea:2, milk:1]
2
false
3`,
    },
    'pl-iteration': {
      note: '`findAll` is filter, `collect` is map, `inject` is reduce.',
      code: `def nums = [1, 2, 3, 4]
println nums.findAll { it % 2 == 0 }.collect { it * it }.sum()
println nums.inject(1) { acc, n -> acc * n }
println nums*.multiply(10)

['a', 'b'].eachWithIndex { w, i -> println "$i $w" }`,
      out: `20
24
[10, 20, 30, 40]
0 a
1 b`,
    },
    'pl-conditions': {
      note: 'Empty text, an empty list, 0 and `null` count as false. `==` compares the values.',
      code: `def age = 16
println age >= 13 && age <= 19
println age in 13..19
if (!'') println 'empty text is false'
if (![]) println 'an empty list too'

def name = null
println name ?: 'nobody'
println name?.length()`,
      out: `true
true
empty text is false
an empty list too
nobody
null`,
    },
    'pl-if': {
      note: '`switch` takes ranges, lists and types, not only single values.',
      code: `def marks = 72
if (marks >= 40) {
    println 'pass'
} else {
    println 'fail'
}

def grade = switch (marks) {
    case 90..100 -> 'A'
    case 60..<90 -> 'B'
    default -> 'C'
}
println grade`,
      out: `pass
B`,
    },
    'pl-loops': {
      note: '`1..3` includes the 3. `3.times` and `each` take a block instead of a loop.',
      code: `for (i in 1..3) {
    println i
}

for (n in 5..1) {
    if (n == 4) continue
    if (n == 2) break
    println "n = $n"
}

def n = 20
while (n > 3) n = n.intdiv(2)
println n
2.times { println "round $it" }`,
      out: `1
2
3
n = 5
n = 3
2
round 0
round 1`,
    },
    'pl-patterns': {
      note: 'Text times a number repeats it. In a block, `it` is the current item.',
      code: `(1..4).each { println '*' * it }

for (row in 1..3) {
    for (col in 1..row) {
        print "$col "
    }
    println()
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
      note: 'The first line says what it looked for. `Possible solutions` often shows the right name.',
      code: `def total(List prices) {
    prices.sum()
}

println total([10, 20])
println totl([10, 20])`,
      out: '30',
      err: `Caught: groovy.lang.MissingMethodException: No signature of method: main.totl() is applicable for argument types: (ArrayList) values: [[10, 20]]
Possible solutions: total(java.util.List), tap(groovy.lang.Closure), with(groovy.lang.Closure), notify(), wait(), run()
groovy.lang.MissingMethodException: No signature of method: main.totl() is applicable for argument types: (ArrayList) values: [[10, 20]]
Possible solutions: total(java.util.List), tap(groovy.lang.Closure), with(groovy.lang.Closure), notify(), wait(), run()
	at main.run(main.groovy:6)`,
    },
    'pl-errors': {
      note: '`try`, `catch` and `finally` as in Java, but nothing forces you to catch.',
      code: `def readAge(String text) {
    if (!text.isInteger()) {
        throw new NumberFormatException("not a number: $text")
    }
    text.toInteger()
}

['20', 'abc'].each { text ->
    try {
        println readAge(text)
    } catch (NumberFormatException e) {
        println "Problem: $e.message"
    } finally {
        println "checked $text"
    }
}`,
      out: `20
checked 20
Problem: not a number: abc
checked abc`,
    },
    'pl-files': {
      note: 'A `File` has it all: `text`, `eachLine`, `<<` to add. They close the file for you.',
      code: `def file = new File('notes.txt')
file.text = 'first line\\n'
file << 'second line\\n'

file.eachLine { println it.toUpperCase() }
println file.readLines().size()

file.withWriter { it.writeLine 'new' }
println file.text.trim()
file.delete()
println file.exists()`,
      out: `FIRST LINE
SECOND LINE
2
new
false`,
    },
    'pl-functions': {
      note: 'The last value is the answer. Types are optional, and so are the brackets of a call.',
      code: `def area(width, height = 1) {
    width * height
}

def greet(Map options, String name) {
    "Hello, $name\${options.mark}"
}

println area(3, 4)
println area(3)
println greet('Asha', mark: '!')
def (low, high) = [4, 9, 2].with { [min(), max()] }
println "$low to $high"`,
      out: `12
3
Hello, Asha!
2 to 9`,
    },
    'pl-scope': {
      note: `A method can't see the script's \`def\` variables, only those made without \`def\`. A block \`{ }\` sees both.`,
      code: `def total = 10
shared = 5

def look() {
    println shared
    println binding.hasVariable('total')
}

look()
[1, 2].each { total += it }
println total`,
      out: `5
false
13`,
    },
    'pl-passing': {
      note: 'As in Java: a method gets the same object, and `=` inside only moves its own name.',
      code: `def addItem(list) {
    list << 4
}

def replace(list) {
    list = [0]
    list
}

def numbers = [1, 2, 3]
addItem(numbers)
replace(numbers)
println numbers`,
      out: '[1, 2, 3, 4]',
    },
    'pl-recursion': {
      note: 'An `int` overflows without a word. A `G` at the end makes a number of any size.',
      code: `def factorial(n) {
    n <= 1 ? 1 : n * factorial(n - 1)
}

println factorial(5)
println factorial(25)
println factorial(25G)`,
      out: `120
2076180480
15511210043330985984000000`,
    },
    'pl-closures': {
      note: 'A block in `{ }` is a value, called a closure. With one parameter, its name is `it`.',
      code: `def counter() {
    def count = 0
    return { -> ++count }
}

def tick = counter()
tick()
tick()
println tick()

def twice = { it * 2 }
println twice(21)
println([1, 2, 3].collect(twice))`,
      out: `3
42
[2, 4, 6]`,
    },
    'pl-memory': {
      note: `\`==\` compares the values, \`.is()\` asks if it is the same object. Java's collector cleans up.`,
      code: `def a = [1, 2]
def b = a
def c = a.collect()
b << 3
println a
println c
println a.is(b)
println a == [1, 2, 3]`,
      out: `[1, 2, 3]
[1, 2]
true
true`,
    },
    'pl-structs': {
      note: '`@Canonical` writes the constructor, the printing and the comparing. For a one-off, use a map.',
      code: `import groovy.transform.Canonical

enum Level { BEGINNER, EXPERT }

@Canonical
class Student {
    String name
    Level level = Level.BEGINNER
}

def asha = new Student('Asha')
asha.level = Level.EXPERT
println asha
println asha == new Student('Asha', Level.EXPERT)
println([x: 1, y: 2].y)`,
      out: `Student(Asha, EXPERT)
true
2`,
    },
    'pl-modules': {
      note: 'A class in its own file is found by its name. `import … as` gives it another one.',
      code: `import static java.lang.Math.max as larger
import groovy.json.JsonOutput

println Greeting.hello('Asha')
println larger(3, 9)
println JsonOutput.toJson([ok: true])`,
      files: [{ name: 'Greeting.groovy', code: `class Greeting {
    static String hello(String name) {
        "Hello, $name!"
    }
}` }],
      out: `Hello, Asha!
9
{"ok":true}`,
    },
    'pl-testing': {
      note: '`assert` draws the whole sum when it fails, with every value. Spock builds tests on it.',
      code: `def isLeap(int year) {
    year % 4 == 0 && year % 100 != 0 || year % 400 == 0
}

assert isLeap(2028)
assert !isLeap(1900)
assert isLeap(2000)
println 'three passed'

def prices = [10, 20]
assert prices.sum() == 31`,
      out: 'three passed',
      err: `Caught: Assertion failed: 

assert prices.sum() == 31
       |      |     |
       |      30    false
       [10, 20]

Assertion failed: 

assert prices.sum() == 31
       |      |     |
       |      30    false
       [10, 20]

	at main.run(main.groovy:11)`,
    },
    'pl-projects': {
      note: 'An expense list: `groupBy` collects, and a map can sort itself by its values.',
      code: `def rows = System.in.readLines().collect { line ->
    def (item, price) = line.split(' ')
    [item: item, price: price.toInteger()]
}

def totals = rows.groupBy { it.item }
    .collectEntries { item, all -> [item, all.price.sum()] }

totals.sort { -it.value }.each { item, sum ->
    printf '%-6s %4d\\n', item, sum
}
println "Total: \${rows.price.sum()}"`,
      in: `tea 10
bus 25
tea 20`,
      out: `tea      30
bus      25
Total: 55`,
    },
    'pl-next-language': {
      note: `The trap: text with \`$\` in it is a GString, not a String. As a key in a map it isn't found.`,
      code: `def id = 7
def prices = ["item$id": 10]
println prices['item7']
println prices["item$id".toString()]

prices = [("item$id".toString()): 10]
println prices['item7']
println(/item$id/ == 'item7')`,
      out: `null
null
10
true`,
    },
    'pl-first-program': {
      note: 'One line is a whole program: no class, no `main`, no semicolon.',
      code: `println 'Hello, Nexora!'`,
      out: 'Hello, Nexora!',
    },
    'pl-variables': {
      note: '`def` takes any value; a type instead of it is checked. Only double quotes fill in `$name`.',
      code: `def name = 'Asha'
int age = 19
age += 1
println "$name is $age"

def thing = 5
println thing.class.simpleName
thing = 'five'
println thing.class.simpleName`,
      out: `Asha is 20
Integer
String`,
    },
    'pl-numbers': {
      note: '`/` on whole numbers gives a decimal. `0.1` is exact, unlike in Java.',
      code: `println 7 / 2
println 7.intdiv(2)
println(-7 % 3)
println 2**10
println 0.1 + 0.2
println 0.1d + 0.2d
println 2G**100`,
      out: `3.5
3
-1
1024
0.3
0.30000000000000004
1267650600228229401496703205376`,
    },
    'pl-bits': {
      note: 'The signs are the usual ones, as in Java.',
      code: `int a = 0b110
int b = 0b011
println Integer.toBinaryString(a & b)
println Integer.toBinaryString(a | b)
println Integer.toBinaryString(a ^ b)
println 1 << 4`,
      out: `10
111
101
16`,
    },
    'pl-text': {
      note: 'A quoted letter is a string, not a character: ask for a `char`. Negative places count from the end.',
      code: `def word = 'नदी'
println word.length()
println word.getBytes('UTF-8').length
println(('A' as char) as int)
println((98 as char).toString())
println 'Groovy'[0] + 'Groovy'[-1]`,
      out: `3
9
65
b
Gy`,
    },
    'pl-input-output': {
      note: '`readLine` gives text. `*.toInteger()` calls the method on every item.',
      code: `def input = System.in.newReader()
def name = input.readLine()
def (a, b) = input.readLine().split(' ')*.toInteger()
println "Hello, $name!"
print "Sum: \${a + b}\\n"
printf '%.2f\\n', a / 2`,
      in: `Asha
3 4`,
      out: `Hello, Asha!
Sum: 7
1.50`,
    },
  },
}
export default groovy
