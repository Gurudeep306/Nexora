import type { AtlasLanguage } from '@/pages/learn-ink/languages/atlas'

const scala: AtlasLanguage = {
  ready: true,
  version: 'Scala 2.13',
  line: `Functions and objects in one language, on Java's machine.`,
  about: {
    why: `Java's rules got in Martin Odersky's way when he added functional ideas to it. Scala (2003) starts fresh, but still uses Java's libraries.`,
    use: 'Large data jobs with Apache Spark, and servers with many users.',
    not: 'Small scripts, or a first language. Compiling takes time, and there is a lot to learn.',
  },
  docs: [
    { label: 'Tour of Scala', href: 'https://docs.scala-lang.org/tour/tour-of-scala.html' },
    { label: 'Scala style guide', href: 'https://docs.scala-lang.org/style/' },
    { label: 'Where Scala came from', href: 'https://www.artima.com/articles/the-origins-of-scala' },
  ],
  stops: {
    'pl-arrays': {
      note: 'Round brackets read a place: `nums(0)`. `List` never changes; an `ArrayBuffer` grows.',
      code: `import scala.collection.mutable.ArrayBuffer

object Main extends App {
  val nums = ArrayBuffer(3, 1, 4)
  nums += 5
  println(s"\${nums(0)} \${nums.last}")
  println(nums.length)
  println(nums.lift(99))

  val list = List(1, 2)
  println(0 :: list)
  println(list)
}`,
      out: `3 5
4
None
List(0, 1, 2)
List(1, 2)`,
    },
    'pl-grids': {
      note: '`Array.fill` runs its last part again for every place, so each row is its own.',
      code: `object Main extends App {
  val grid = Array.fill(2, 3)(0)
  grid(0)(1) = 5
  for (row <- grid) println(row.mkString(" "))

  val rows = Vector(Vector(1, 2, 3), Vector(4, 5, 6))
  println(rows.transpose)
  println(rows.map(_.sum))
}`,
      out: `0 5 0
0 0 0
Vector(Vector(1, 4), Vector(2, 5), Vector(3, 6))
Vector(6, 15)`,
    },
    'pl-strings': {
      note: `Strings are Java's: they never change. Three quotes hold text over many lines.`,
      code: `object Main extends App {
  val s = "red,green,blue"
  println(s.split(",").toList)
  println(s.substring(4, 9))
  println(s.toUpperCase)
  println(s.replace("red", "pink"))
  println(s.contains("blue"))
  println(s.reverse.take(4))
}`,
      out: `List(red, green, blue)
green
RED,GREEN,BLUE
pink,green,blue
true
eulb`,
    },
    'pl-maps-sets': {
      note: 'Adding to a `Map` gives a new one. `get` answers with an `Option`.',
      code: `object Main extends App {
  val words = List("tea", "milk", "tea")
  val counts = words.groupBy(identity).map {
    case (word, all) => word -> all.size
  }
  println(counts("tea"))
  println(counts.get("sugar"))

  val more = counts + ("bus" -> 1)
  println(s"\${more.size} \${counts.size}")

  println(Set(1, 2, 2, 3))
}`,
      out: `2
None
3 2
Set(1, 2, 3)`,
    },
    'pl-iteration': {
      note: '`for … yield` builds a new list. It is another way to write `filter` and `map`.',
      code: `object Main extends App {
  val nums = List(1, 2, 3, 4)
  println(nums.filter(_ % 2 == 0).map(n => n * n).sum)
  println(for (n <- nums if n > 2) yield n * 10)
  println(nums.foldLeft(1)(_ * _))

  for ((word, i) <- List("a", "b").zipWithIndex)
    println(s"$i $word")
}`,
      out: `20
List(30, 40)
24
0 a
1 b`,
    },
    'pl-conditions': {
      note: '`==` compares the values, also for text. An `Option` says that something may be missing.',
      code: `object Main extends App {
  val age = 16
  println(age >= 13 && age <= 19)
  println(!(age > 18))
  println("abc" == new String("abc"))

  val name: Option[String] = None
  println(name.getOrElse("nobody"))
  println(Some("Asha").getOrElse("nobody"))
}`,
      out: `true
true
true
nobody
Asha`,
    },
    'pl-if': {
      note: '`if` and `match` give back a value. `match` needs no `break`, and `if` can guard a case.',
      code: `object Main extends App {
  val marks = 72
  println(if (marks >= 40) "pass" else "fail")

  val grade = marks match {
    case m if m >= 90 => "A"
    case m if m >= 60 => "B"
    case _            => "C"
  }
  println(grade)

  val day = 6 match {
    case 6 | 7 => "weekend"
    case _     => "weekday"
  }
  println(day)
}`,
      out: `pass
B
weekend`,
    },
    'pl-loops': {
      note: 'No `break` and no `continue`: put the condition into the `for`, or use `takeWhile`.',
      code: `object Main extends App {
  for (i <- 1 to 3) println(i)

  for (n <- 5 to 1 by -1 if n != 4 && n > 2) {
    println(s"n = $n")
  }

  var n = 20
  while (n > 3) n /= 2
  println(n)
}`,
      out: `1
2
3
n = 5
n = 3
2`,
    },
    'pl-patterns': {
      note: 'Text times a number repeats it. One `for` can hold both loops.',
      code: `object Main extends App {
  for (row <- 1 to 4) println("*" * row)

  for (row <- 1 to 3) println((1 to row).mkString(" "))

  for (row <- 1 to 2; col <- 1 to 2) print(s"($row,$col) ")
  println()
}`,
      out: `*
**
***
****
1
1 2
1 2 3
(1,1) (1,2) (2,1) (2,2) `,
    },
    'pl-debugging': {
      note: 'The compiler checks types first, so nothing runs. The `^` points at the exact place.',
      code: `object Main extends App {
  def total(prices: List[Int]): Int = prices.sum

  println(total(List(10, 20)))
  println(total(List(10, "20")))
}`,
      err: `Main.scala:5: error: type mismatch;
 found   : String("20")
 required: Int
  println(total(List(10, "20")))
                         ^
1 error`,
    },
    'pl-errors': {
      note: '`catch` matches the kind of error. `Try` turns the outcome into a value instead.',
      code: `import scala.util.Try

object Main extends App {
  def readAge(text: String): Int =
    try text.toInt
    catch {
      case _: NumberFormatException =>
        println(s"Problem: $text")
        0
    } finally println(s"checked $text")

  println(readAge("20"))
  println(readAge("abc"))
  println(Try("30".toInt).isSuccess)
  println("x1".toIntOption)
}`,
      out: `checked 20
20
Problem: abc
checked abc
0
true
None`,
    },
    'pl-files': {
      note: '`Using.resource` closes the file, also after an error. Plain `Using` answers with a `Try`: look at it, or errors go unseen.',
      code: `import java.io.{File, PrintWriter}
import scala.io.Source
import scala.util.Using

object Main extends App {
  Using.resource(new PrintWriter("notes.txt")) { out =>
    out.println("first line")
    out.println("second line")
  }

  Using.resource(Source.fromFile("notes.txt")) { in =>
    in.getLines().foreach(line => println(line.toUpperCase))
  }

  val missing = Using(Source.fromFile("nothing.txt"))(_.size)
  println(missing.isFailure)
  new File("notes.txt").delete()
}`,
      out: `FIRST LINE
SECOND LINE
true`,
    },
    'pl-functions': {
      note: 'The last value is the answer. Arguments can have names and defaults.',
      code: `object Main extends App {
  def area(width: Int, height: Int = 1): Int = width * height

  def minMax(nums: Int*): (Int, Int) = (nums.min, nums.max)

  println(area(3, 4))
  println(area(3))
  println(area(height = 5, width = 2))
  val (low, high) = minMax(4, 9, 2)
  println(s"$low to $high")
}`,
      out: `12
3
10
2 to 9`,
    },
    'pl-scope': {
      note: 'A block `{ }` has its own names, and its last line is its value.',
      code: `object Main extends App {
  var total = 10
  val result = {
    val total = 99
    total + 1
  }
  println(result)
  println(total)

  for (n <- 1 to 2) total += n
  println(total)
}`,
      out: `100
10
13`,
    },
    'pl-passing': {
      note: `Parameters can't be set again. An \`Array\` is shared; a \`List\` can't change at all.`,
      code: `object Main extends App {
  def setFirst(nums: Array[Int]): Unit = nums(0) = 99
  def withFour(nums: List[Int]): List[Int] = nums :+ 4

  val array = Array(1, 2, 3)
  setFirst(array)
  println(array.mkString(" "))

  val list = List(1, 2, 3)
  println(withFour(list))
  println(list)
}`,
      out: `99 2 3
List(1, 2, 3, 4)
List(1, 2, 3)`,
    },
    'pl-recursion': {
      note: `A call that comes last becomes a loop, so the stack can't overflow. \`@tailrec\` refuses the program if it doesn't.`,
      code: `import scala.annotation.tailrec

object Main extends App {
  def factorial(n: BigInt): BigInt =
    if (n <= 1) 1 else n * factorial(n - 1)

  @tailrec
  def sum(n: Int, acc: Long = 0): Long =
    if (n == 0) acc else sum(n - 1, acc + n)

  println(factorial(5))
  println(factorial(25))
  println(sum(1000000))
}`,
      out: `120
15511210043330985984000000
500000500000`,
    },
    'pl-closures': {
      note: '`n => n * 2` is a value, `_ * 2` the short form. It keeps the variables around it.',
      code: `object Main extends App {
  def counter(): () => Int = {
    var count = 0
    () => { count += 1; count }
  }

  val tick = counter()
  tick()
  tick()
  println(tick())

  val double = (n: Int) => n * 2
  println(List(1, 2, 3).map(double))
  println(List(1, 2, 3).map(_ + 10))
}`,
      out: `3
List(2, 4, 6)
List(11, 12, 13)`,
    },
    'pl-memory': {
      note: `\`==\` compares the values, \`eq\` asks if it is the same object. An \`Array\` is Java's: there \`==\` asks that too.`,
      code: `object Main extends App {
  val a = Array(1, 2, 3)
  val b = a
  val c = a.clone()
  b(0) = 99
  println(a.mkString(" "))
  println(c.mkString(" "))
  println(Array(1, 2) == Array(1, 2))

  println(List(1, 2) == List(1, 2))
  println(List(1, 2) eq List(1, 2))
}`,
      out: `99 2 3
1 2 3
false
true
false`,
    },
    'pl-structs': {
      note: 'A `case class` gives you printing, comparing and `copy` for free.',
      code: `sealed trait Level
case object Beginner extends Level
case object Expert extends Level

case class Student(name: String, level: Level)

object Main extends App {
  val asha = Student("Asha", Beginner)
  val later = asha.copy(level = Expert)
  println(asha)
  println(later)
  println(asha == Student("Asha", Beginner))
}`,
      out: `Student(Asha,Beginner)
Student(Asha,Expert)
true`,
    },
    'pl-modules': {
      note: '`object` groups functions, `package` groups files. Names can be changed while importing.',
      code: `import greeting.Greeting.hello
import scala.math.{max => larger}

object Main extends App {
  println(hello("Asha"))
  println(larger(3, 9))
}`,
      files: [{ name: 'Greeting.scala', code: `package greeting

object Greeting {
  private val word = "Hello"
  def hello(name: String): String = s"$word, $name!"
}` }],
      out: `Hello, Asha!
9`,
    },
    'pl-testing': {
      note: 'ScalaTest and MUnit are the usual tools, installed apart. `assert` is built in.',
      code: `object Main extends App {
  def isLeap(year: Int): Boolean =
    year % 4 == 0 && year % 100 != 0 || year % 400 == 0

  val cases = List(2028 -> true, 1900 -> false, 2000 -> true)
  for ((year, expected) <- cases)
    assert(isLeap(year) == expected, s"wrong for $year")

  println(s"\${cases.size} tests passed")
}`,
      out: '3 tests passed',
    },
    'pl-projects': {
      note: 'An expense list: `groupMapReduce` collects, picks the price and adds up in one step.',
      code: `import scala.io.Source

object Main extends App {
  val rows = Source.stdin.getLines().map { line =>
    val parts = line.split(" ")
    (parts(0), parts(1).toInt)
  }.toList

  val totals = rows.groupMapReduce(_._1)(_._2)(_ + _)

  for ((item, sum) <- totals.toList.sortBy(-_._2))
    println(f"$item%-6s $sum%4d")

  println("Total: " + totals.values.sum)
}`,
      in: `tea 10
bus 25
tea 20`,
      out: `tea      30
bus      25
Total: 55`,
    },
    'pl-next-language': {
      note: `The trap: a \`List\` can't change, so \`:+\` gives a new one. Forget to keep it, and nothing has changed.`,
      code: `object Main extends App {
  val list = List(1, 2)
  val longer = list :+ 3
  println(list)
  println(longer)

  var names = List("Asha")
  names = names :+ "Ravi"
  println(names)
}`,
      out: `List(1, 2)
List(1, 2, 3)
List(Asha, Ravi)`,
    },
    'pl-first-program': {
      note: 'The program is an object; `extends App` runs its lines. Newer Scala 3 also allows a plain `@main def`.',
      code: `object Main extends App {
  println("Hello, Nexora!")
}`,
      out: 'Hello, Nexora!',
    },
    'pl-variables': {
      note: '`val` is set once, `var` can change. The type is worked out, and then it stays.',
      code: `object Main extends App {
  val name = "Asha"
  var age = 19
  age += 1
  println(s"$name is $age")

  val price: Double = 2
  println(price)
}`,
      out: `Asha is 20
2.0`,
    },
    'pl-numbers': {
      note: 'As in Java: whole numbers stay whole, `%` can be below 0, and `Int` overflows.',
      code: `object Main extends App {
  println(7 / 2)
  println(7 / 2.0)
  println(-7 % 3)
  println(Math.floorMod(-7, 3))
  val big = Int.MaxValue
  println(big + 1)
  println(BigInt(2).pow(100))
}`,
      out: `3
3.5
-1
2
-2147483648
1267650600228229401496703205376`,
    },
    'pl-bits': {
      note: 'The signs are the usual ones. `toBinaryString` shows the bits.',
      code: `object Main extends App {
  val (a, b) = (6, 3)
  println((a & b).toBinaryString)
  println((a | b).toBinaryString)
  println((a ^ b).toBinaryString)
  println(1 << 4)
  println(Integer.parseInt("110", 2))
}`,
      out: `10
111
101
16
6`,
    },
    'pl-text': {
      note: 'Double quotes make a string, single quotes one `Char`. A string works like a list of them.',
      code: `object Main extends App {
  val word = "नदी"
  println(word.length)
  println(word.getBytes("UTF-8").length)
  println('A'.toInt)
  println(98.toChar)
  println("Scala".head)
  println("Scala".count(_ == 'a'))
}`,
      out: `3
9
65
b
S
2`,
    },
    'pl-input-output': {
      note: '`readLine` gives text; `toInt` makes a number of it. `f"…"` formats.',
      code: `import scala.io.StdIn.readLine

object Main extends App {
  val name = readLine()
  val nums = readLine().split(" ").map(_.toInt)
  println(s"Hello, $name!")
  print("Sum: " + nums.sum + "\\n")
  println(f"\${nums(0) / 2.0}%.2f")
}`,
      in: `Asha
3 4`,
      out: `Hello, Asha!
Sum: 7
1.50`,
    },
  },
}
export default scala
