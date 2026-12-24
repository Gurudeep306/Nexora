import type { AtlasLanguage } from '@/pages/learn-ink/languages/atlas'

const d: AtlasLanguage = {
  ready: true,
  version: 'D 2.111',
  line: 'As fast and close to the machine as C++, with much less to write.',
  about: {
    why: 'Walter Bright had written C++ compilers for years and wanted a better C++. The first D came out in 2001.',
    use: 'Fast systems: the storage of Weka, sound plugins, and passenger information for railways.',
    not: 'A first language, as its makers say themselves, and work that a garbage collector may never pause.',
  },
  docs: [
    { label: 'The D language', href: 'https://dlang.org/spec/spec.html' },
    { label: 'The Phobos library', href: 'https://dlang.org/phobos/index.html' },
    { label: 'The D style', href: 'https://dlang.org/dstyle.html' },
    { label: 'Where D came from', href: 'https://dlang.org/foundation/about.html' },
  ],
  stops: {
    'pl-arrays': {
      note: '`~=` adds at the end, `$` stands for the length. `nums[1 .. 3]` is a window on the same items.',
      code: `import std.stdio;

void main()
{
    int[] nums = [3, 1, 4];
    nums ~= 5;
    writeln(nums);
    writeln(nums[0], " ", nums[$ - 1]);
    writeln(nums.length);

    int[] part = nums[1 .. 3];
    part[0] = 99;
    writeln(nums);

    int[3] fixed = [1, 2, 3];
    writeln(fixed.length);
}`,
      out: `[3, 1, 4, 5]
3 5
4
[3, 99, 4, 5]
3`,
    },
    'pl-grids': {
      note: '`int[3][2]` is 2 rows of 3 in one block, used as `grid[row][col]`. It starts filled with 0.',
      code: `import std.stdio;

void main()
{
    int[3][2] grid;
    grid[0][1] = 5;
    foreach (row; grid)
        writeln(row);
    writeln(grid.sizeof / int.sizeof);

    auto rows = new int[][](2, 4);
    rows[1][3] = 7;
    writeln(rows);
}`,
      out: `[0, 5, 0]
[0, 0, 0]
6
[[0, 0, 0, 0], [0, 0, 0, 7]]`,
    },
    'pl-strings': {
      note: `A string's characters can't change, so each function gives a new string. \`~\` joins two.`,
      code: `import std.algorithm, std.array, std.stdio, std.string;

void main()
{
    string s = "red,green,blue";
    writeln(s.split(","));
    writeln(s[4 .. 9]);
    writeln(s.toUpper);
    writeln(s.replace("red", "pink"));
    writeln(s.canFind("blue"));
    writeln("a" ~ "-" ~ "b");
    writeln(["a", "b"].join("-"));
}`,
      out: `["red", "green", "blue"]
green
RED,GREEN,BLUE
pink,green,blue
true
a-b
a-b`,
    },
    'pl-maps-sets': {
      note: 'Maps are built in: `int[string]` has text keys and `int` values. `in` looks a key up.',
      code: `import std.algorithm, std.array, std.stdio;

void main()
{
    int[string] counts;
    foreach (w; ["tea", "milk", "tea"])
        counts[w]++;

    writeln(counts["tea"], " ", counts.length);
    writeln(counts.get("sugar", 0));
    if (auto found = "milk" in counts)
        writeln("milk: ", *found);
    writeln(counts.keys.sort);

    writeln([3, 1, 2, 2].sort.uniq);
}`,
      out: `2 2
0
milk: 1
["milk", "tea"]
[1, 2, 3]`,
    },
    'pl-iteration': {
      note: 'Each step takes its function after `!`. Nothing is worked out until the end of the chain asks.',
      code: `import std.algorithm, std.range, std.stdio;

void main()
{
    auto nums = [1, 2, 3, 4];
    writeln(nums.filter!(n => n % 2 == 0)
                .map!(n => n * n)
                .sum);
    writeln(nums.fold!((acc, n) => acc * n)(1));

    foreach (i, item; ["a", "b"])
        writeln(i, " ", item);
    writeln(iota(1, 100).map!(n => n * n).take(3));
}`,
      out: `20
24
0 a
1 b
[1, 4, 9]`,
    },
    'pl-conditions': {
      note: '`==` compares the contents, also of text and arrays. `is` asks if it is the same one.',
      code: `import std.stdio;

void main()
{
    int age = 16;
    writeln(age >= 13 && age <= 19);
    writeln(age != 18);
    writeln(!(age == 16));

    string name;
    writeln(name is null ? "nobody" : name);
    writeln([1, 2] == [1, 2]);
}`,
      out: `true
true
false
nobody
true`,
    },
    'pl-if': {
      note: '`switch` works on text too. Falling into the next case is refused, so each ends with `break`.',
      code: `import std.stdio;

void main()
{
    int marks = 72;
    if (marks >= 90)
        writeln("A");
    else if (marks >= 60)
        writeln("B");
    else
        writeln("C");

    switch ("sun")
    {
    case "sat", "sun":
        writeln("weekend");
        break;
    default:
        writeln("workday");
    }
}`,
      out: `B
weekend`,
    },
    'pl-loops': {
      note: '`foreach` goes through a range or an array. `1 .. 4` stops before 4.',
      code: `import std.stdio;

void main()
{
    foreach (i; 1 .. 4)
        writeln(i);

    foreach (n; 1 .. 6)
    {
        if (n == 2) continue;
        if (n == 4) break;
        writeln("n = ", n);
    }

    int n = 20;
    while (n > 3)
        n /= 2;
    writeln(n);
}`,
      out: `1
2
3
n = 1
n = 3
2`,
    },
    'pl-patterns': {
      note: '`replicate` repeats text. `write` stays on the line, `writeln` ends it.',
      code: `import std.array, std.stdio;

void main()
{
    foreach (row; 1 .. 5)
        writeln("*".replicate(row));

    foreach (row; 1 .. 4)
    {
        foreach (col; 1 .. row + 1)
            write(col, " ");
        writeln;
    }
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
      note: `The number in brackets is the line. The compiler lists the function you called and why it doesn't fit.`,
      code: `import std.stdio;

int total(int a, int b)
{
    return a + b;
}

void main()
{
    writeln(total(10, 20));
    writeln(total(10, "20"));
}`,
      err: `main.d(11): Error: function \`total\` is not callable using argument types \`(int, string)\`
    writeln(total(10, "20"));
                 ^
main.d(11):        cannot pass argument \`"20"\` of type \`string\` to parameter \`int b\`
main.d(3):        \`main.total(int a, int b)\` declared here
int total(int a, int b)
    ^`,
    },
    'pl-errors': {
      note: '`scope(exit)` runs at the end of the block, whatever happens. It often replaces `finally`.',
      code: `import std.conv, std.stdio;

int readAge(string text)
{
    scope (exit) writeln("checked ", text);
    return text.to!int;
}

void main()
{
    foreach (text; ["20", "abc"])
    {
        try
            writeln(readAge(text));
        catch (ConvException e)
            writeln("Problem: ", text, " is not a number");
    }
}`,
      out: `checked 20
20
checked abc
Problem: abc is not a number`,
    },
    'pl-files': {
      note: 'A `File` closes by itself at the end of its block, also after an error.',
      code: `import std.file : exists, remove;
import std.stdio, std.string;

void main()
{
    {
        auto file = File("notes.txt", "w");
        file.writeln("first line");
        file.writeln("second line");
    }

    foreach (line; File("notes.txt").byLine)
        writeln(line.toUpper);

    remove("notes.txt");
    writeln(exists("notes.txt"));
}`,
      out: `FIRST LINE
SECOND LINE
false`,
    },
    'pl-functions': {
      note: '`4.area(3)` is the same call as `area(4, 3)`: the first argument may stand in front.',
      code: `import std.stdio;

int area(int width, int height = 1)
{
    return width * height;
}

T largest(T)(T a, T b)
{
    return a > b ? a : b;
}

void main()
{
    writeln(area(3, 4));
    writeln(area(3));
    writeln(4.area(3));
    writeln(largest(2, 9), " ", largest("ab", "b"));
}`,
      out: `12
3
12
9 b`,
    },
    'pl-scope': {
      note: `An inner block can't use a name again that the function already has: the compiler refuses.`,
      code: `import std.stdio;

int total = 10;

void main()
{
    int total = 99;
    writeln(total);
    writeln(.total);

    {
        int inner = 5;
        total += inner;
    }
    writeln(total);
    writeln(__traits(compiles, inner));
}`,
      out: `99
10
104
false`,
    },
    'pl-passing': {
      note: 'Numbers and structs are copied, `ref` passes your own variable. An array shares its items.',
      code: `import std.stdio;

void change(int n) { n = 99; }
void changeRef(ref int n) { n = 99; }
void changeItem(int[] list) { list[0] = 99; }

void main()
{
    int a = 1;
    change(a);
    writeln(a);
    changeRef(a);
    writeln(a);

    int[] list = [1, 2, 3];
    changeItem(list);
    writeln(list);
    changeItem(list.dup);
    writeln(list);
}`,
      out: `1
99
[99, 2, 3]
[99, 2, 3]`,
    },
    'pl-recursion': {
      note: 'The compiler can run a function while it compiles: `enum` asks for that.',
      code: `import std.stdio;

long factorial(long n)
{
    return n <= 1 ? 1 : n * factorial(n - 1);
}

enum answer = factorial(10);

void main()
{
    writeln(factorial(5));
    writeln(factorial(20));
    writeln(answer);
}`,
      out: `120
2432902008176640000
3628800`,
    },
    'pl-closures': {
      note: '`n => n * 2` is a function. A `delegate` takes the variables around it along.',
      code: `import std.algorithm, std.stdio;

int delegate() counter()
{
    int count = 0;
    return () => ++count;
}

void main()
{
    auto tick = counter();
    tick();
    tick();
    writeln(tick());

    auto twice = (int n) => n * 2;
    writeln(twice(5));
    writeln([1, 2, 3].map!(n => n * 2));
}`,
      out: `3
10
[2, 4, 6]`,
    },
    'pl-memory': {
      note: 'The garbage collector frees what `new` made. Pointers are there too, without the arrow of C.',
      code: `import std.stdio;

struct Point { int x; }

void main()
{
    int[] a = [1, 2, 3];
    int[] b = a;
    int[] c = a.dup;
    b[0] = 99;
    writeln(a, " ", c);
    writeln(a is b, " ", a is c);

    Point* p = new Point(5);
    p.x = 6;
    writeln(p.x);
}`,
      out: `[99, 2, 3] [1, 2, 3]
true false
6`,
    },
    'pl-structs': {
      note: 'A `struct` is copied, a `class` is shared. A struct prints and compares without extra code.',
      code: `import std.stdio;

enum Level { beginner, expert }

struct Student
{
    string name;
    Level level = Level.beginner;
}

void main()
{
    auto asha = Student("Asha");
    auto later = asha;
    later.level = Level.expert;
    writeln(asha);
    writeln(later);
    writeln(asha == Student("Asha"));
}`,
      out: `Student("Asha", beginner)
Student("Asha", expert)
true`,
    },
    'pl-modules': {
      note: 'A file is a module. `import greeting : hello` takes one name; `private` keeps a name inside.',
      code: `import greeting : hello;
import std.algorithm : maxElement;
import std.stdio;

void main()
{
    writeln(hello("Asha"));
    writeln([3, 9, 4].maxElement);
}`,
      files: [{ name: 'greeting.d', code: `module greeting;

private string word = "Hello";

string hello(string name)
{
    return word ~ ", " ~ name ~ "!";
}` }],
      out: `Hello, Asha!
9`,
    },
    'pl-testing': {
      note: 'Tests are part of the language: `unittest` blocks beside the code, run with `-unittest`.',
      code: `bool isLeap(int year)
{
    return year % 4 == 0 && year % 100 != 0 || year % 400 == 0;
}

unittest
{
    assert(isLeap(2028));
    assert(!isLeap(2027));
}

unittest
{
    assert(!isLeap(1900));
    assert(isLeap(2000));
}

void main() {}`,
      out: '1 modules passed unittests',
    },
    'pl-projects': {
      note: 'An expense list: `byLine` reads, a built-in map adds up, `sort` puts the largest first.',
      code: `import std.algorithm, std.array, std.conv, std.stdio;

void main()
{
    int[string] totals;
    foreach (line; stdin.byLineCopy)
    {
        auto parts = line.split;
        totals[parts[0]] += parts[1].to!int;
    }

    auto rows = totals.byKeyValue.array;
    rows.sort!((a, b) => a.value > b.value);
    foreach (row; rows)
        writefln("%-6s %4d", row.key, row.value);

    writeln("Total: ", totals.byValue.sum);
}`,
      in: `tea 10
bus 25
tea 20`,
      out: `tea      30
bus      25
Total: 55`,
    },
    'pl-next-language': {
      note: 'The trap: a decimal starts as `nan`, not 0, and `nan` stays `nan` whatever you add.',
      code: `import std.stdio;

void main()
{
    double sum;
    sum += 5;
    writeln(sum);

    double total = 0;
    total += 5;
    writeln(total);

    int count;
    writeln(count);
}`,
      out: `nan
5
0`,
    },
    'pl-first-program': {
      note: 'Like C: the work starts in `main`. `writeln` comes from the library `std.stdio`.',
      code: `import std.stdio;

void main()
{
    writeln("Hello, Nexora!");
}`,
      out: 'Hello, Nexora!',
    },
    'pl-variables': {
      note: '`auto` works out the type, which then stays. `immutable` is a value that never changes.',
      code: `import std.stdio;

void main()
{
    auto name = "Asha";
    int age = 19;
    age += 1;
    writeln(name, " is ", age);

    immutable city = "Pune";
    writeln(city);
    writeln(typeid(age), " ", int.init);
}`,
      out: `Asha is 20
Pune
int 0`,
    },
    'pl-numbers': {
      note: 'As in C: whole numbers stay whole and wrap around. `^^` is power, and `BigInt` has no limit.',
      code: `import std.bigint, std.stdio;

void main()
{
    writeln(7 / 2);
    writeln(7 / 2.0);
    writeln(-7 % 3);
    writeln(2 ^^ 10);
    writeln(BigInt(2) ^^ 100);

    int big = int.max;
    writeln(big + 1);
    double a = 0.1, b = 0.2;
    writefln("%.17g", a + b);
}`,
      out: `3
3.5
-1
1024
1267650600228229401496703205376
-2147483648
0.30000000000000004`,
    },
    'pl-bits': {
      note: 'The signs of C. `0b110` is binary, and `%b` prints binary.',
      code: `import std.stdio;

void main()
{
    int a = 0b110;
    int b = 0b011;
    writefln("%b", a & b);
    writefln("%b", a | b);
    writefln("%b", a ^ b);
    writeln(1 << 4);
}`,
      out: `10
111
101
16`,
    },
    'pl-text': {
      note: 'A `string` is UTF-8 bytes, so `length` counts bytes. `walkLength` goes through the characters.',
      code: `import std.range, std.stdio;

void main()
{
    string word = "नदी";
    writeln(word.length);
    writeln(word.walkLength);
    writeln(word.front);
    writeln(cast(int) 'A');
    writeln(cast(char) 98);
    writeln("D lang"[0]);
}`,
      out: `9
3
न
65
b
D`,
    },
    'pl-input-output': {
      note: '`readln` gives a line with its line end; `strip` cuts it off. `to!int` makes a number of text.',
      code: `import std.algorithm, std.array, std.conv;
import std.stdio, std.string;

void main()
{
    string name = readln.strip;
    int[] nums = readln.split.to!(int[]);
    writeln("Hello, ", name, "!");
    writeln("Sum: ", nums.sum);
    writefln("%.2f", nums[0] / 2.0);
}`,
      in: `Asha
3 4`,
      out: `Hello, Asha!
Sum: 7
1.50`,
    },
  },
}
export default d
