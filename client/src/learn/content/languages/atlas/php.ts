import type { AtlasLanguage } from '@/pages/learn-ink/languages/atlas'

const php: AtlasLanguage = {
  ready: true,
  version: 'PHP 8.3',
  line: 'The language of web servers: it starts, answers one request and forgets.',
  about: {
    why: 'In 1994 Rasmus Lerdorf wrote small tools to count the visits to his online resume. People wanted more, and they grew into PHP.',
    use: 'Websites: WordPress, Wikipedia and a large share of all others.',
    not: 'Programs without a web page, such as games, phone apps or heavy calculation.',
  },
  docs: [
    { label: 'PHP manual', href: 'https://www.php.net/manual/en/' },
    { label: 'PER coding style', href: 'https://www.php-fig.org/per/coding-style/' },
    { label: 'Where PHP came from', href: 'https://www.php.net/manual/en/history.php.php' },
  ],
  stops: {
    'pl-arrays': {
      note: 'An array is a list and a map in one. `$nums[] =` adds at the end.',
      code: `<?php
$nums = [3, 1, 4];
$nums[] = 5;
echo $nums[0], " ", $nums[count($nums) - 1], "\\n";
echo $nums[99] ?? "nothing there", "\\n";
echo array_pop($nums), "\\n";
echo implode(", ", $nums), "\\n";

sort($nums);
echo implode(", ", $nums), "\\n";`,
      out: `3 5
nothing there
5
3, 1, 4
1, 3, 4`,
    },
    'pl-grids': {
      note: 'An array of arrays. `array_fill` is safe here, because each row is a copy.',
      code: `<?php
$grid = array_fill(0, 2, array_fill(0, 3, 0));
$grid[0][1] = 5;
foreach ($grid as $row) {
    echo implode(" ", $row), "\\n";
}
echo count($grid), " x ", count($grid[0]), "\\n";`,
      out: `0 5 0
0 0 0
2 x 3`,
    },
    'pl-strings': {
      note: 'A dot joins strings. The functions give back a new string.',
      code: `<?php
$s = "red,green,blue";
print_r(explode(",", $s));
echo substr($s, 4, 5), "\\n";
echo strtoupper($s), "\\n";
var_dump(str_contains($s, "blue"));
echo str_replace("red", "pink", $s) . ",white", "\\n";`,
      out: `Array
(
    [0] => red
    [1] => green
    [2] => blue
)
green
RED,GREEN,BLUE
bool(true)
pink,green,blue,white`,
    },
    'pl-maps-sets': {
      note: 'A map is an array with your own keys, kept in the order you added them.',
      code: `<?php
$counts = [];
foreach (["tea", "milk", "tea"] as $w) {
    $counts[$w] = ($counts[$w] ?? 0) + 1;
}

foreach ($counts as $word => $n) {
    echo "$word: $n\\n";
}
var_dump(isset($counts["sugar"]));
echo count(array_unique([1, 2, 2, 3])), "\\n";`,
      out: `tea: 2
milk: 1
bool(false)
3`,
    },
    'pl-iteration': {
      note: 'Mind the order: `array_map` takes the function first, `array_filter` the array first.',
      code: `<?php
$nums = [1, 2, 3, 4];
$even = array_filter($nums, fn($n) => $n % 2 === 0);
$squares = array_map(fn($n) => $n * $n, $even);
echo array_sum($squares), "\\n";
echo array_reduce($nums, fn($a, $n) => $a * $n, 1), "\\n";

foreach ($nums as $i => $n) {
    echo "$i:$n ";
}
echo "\\n";`,
      out: `20
24
0:1 1:2 2:3 3:4 `,
    },
    'pl-conditions': {
      note: 'Use `===`: it compares without changing types. `0`, `""`, `"0"`, `[]` and `null` are false.',
      code: `<?php
$age = 16;
var_dump($age >= 13 && $age <= 19);
var_dump("5" == 5);
var_dump("5" === 5);
if (!"0") {
    echo "\\"0\\" is false\\n";
}

$name = null;
echo $name ?? "nobody", "\\n";`,
      out: `bool(true)
bool(true)
bool(false)
"0" is false
nobody`,
    },
    'pl-if': {
      note: '`match` gives back a value, compares with `===` and needs no `break`.',
      code: `<?php
$marks = 72;
if ($marks >= 90) {
    echo "A\\n";
} elseif ($marks >= 60) {
    echo "B\\n";
} else {
    echo "C\\n";
}

$day = 6;
echo match ($day) {
    6, 7 => "weekend",
    default => "weekday",
}, "\\n";
echo $marks >= 40 ? "pass" : "fail", "\\n";`,
      out: `B
weekend
pass`,
    },
    'pl-loops': {
      note: 'The `for` of C, and `foreach` for lists: the list first, then the name.',
      code: `<?php
for ($i = 1; $i <= 3; $i++) {
    echo "$i\\n";
}

foreach ([5, 4, 3, 2, 1] as $n) {
    if ($n === 4) {
        continue;
    }
    if ($n === 2) {
        break;
    }
    echo "n = $n\\n";
}

$n = 20;
while ($n > 3) {
    $n = intdiv($n, 2);
}
echo "$n\\n";`,
      out: `1
2
3
n = 5
n = 3
2`,
    },
    'pl-patterns': {
      note: '`str_repeat` draws a whole row, so one loop is enough.',
      code: `<?php
for ($row = 1; $row <= 4; $row++) {
    echo str_repeat("*", $row), "\\n";
}

for ($row = 1; $row <= 3; $row++) {
    for ($col = 1; $col <= $row; $col++) {
        echo "$col ";
    }
    echo "\\n";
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
      note: 'The first line says what and where. The `#0` lines say who called whom, newest first.',
      code: `<?php
function total(array $prices): int
{
    return array_sum($prices);
}

echo total([10, 20]), "\\n";
echo total("10, 20"), "\\n";`,
      out: '30',
      err: `Fatal error: Uncaught TypeError: total(): Argument #1 ($prices) must be of type array, string given, called in main.php on line 8 and defined in main.php:2
Stack trace:
#0 main.php(8): total('10, 20')
#1 {main}
  thrown in main.php on line 2`,
    },
    'pl-errors': {
      note: `\`throw\`, \`try\`, \`catch\`, \`finally\`. PHP's own \`Error\`s, such as a wrong type, are not \`Exception\`s.`,
      code: `<?php
function readAge(string $text): int
{
    if (!is_numeric($text)) {
        throw new InvalidArgumentException(
            "not a number: $text"
        );
    }
    return (int) $text;
}

foreach (["20", "abc"] as $text) {
    try {
        echo readAge($text), "\\n";
    } catch (InvalidArgumentException $e) {
        echo "Problem: ", $e->getMessage(), "\\n";
    } finally {
        echo "checked $text\\n";
    }
}`,
      out: `20
checked 20
Problem: not a number: abc
checked abc`,
    },
    'pl-files': {
      note: 'For small files, one call reads or writes everything. `fopen` goes line by line.',
      code: `<?php
file_put_contents("notes.txt", "first line\\nsecond line\\n");

foreach (file("notes.txt", FILE_IGNORE_NEW_LINES) as $line) {
    echo strtoupper($line), "\\n";
}

$file = fopen("notes.txt", "a");
fwrite($file, "third line\\n");
fclose($file);
echo count(file("notes.txt")), "\\n";
unlink("notes.txt");`,
      out: `FIRST LINE
SECOND LINE
3`,
    },
    'pl-functions': {
      note: 'Types are optional but checked when the function is called. Arguments can have names.',
      code: `<?php
function area(int $width, int $height = 1): int
{
    return $width * $height;
}

function minMax(int ...$nums): array
{
    return [min($nums), max($nums)];
}

echo area(3, 4), "\\n";
echo area(height: 5, width: 2), "\\n";
[$low, $high] = minMax(4, 9, 2);
echo "$low to $high\\n";`,
      out: `12
10
2 to 9`,
    },
    'pl-scope': {
      note: `A function sees nothing from outside. A block is no scope: a loop's names live on after it.`,
      code: `<?php
$total = 10;

function look(): string
{
    return isset($total) ? "sees it" : "no total here";
}

echo look(), "\\n";
for ($i = 0; $i < 3; $i++) {
    $last = $i;
}
echo "$i $last\\n";`,
      out: `no total here
3 2`,
    },
    'pl-passing': {
      note: 'Arrays are copied when you pass them. `&` in front of the parameter shares it.',
      code: `<?php
function addCopy(array $list): void
{
    $list[] = 4;
}

function addItem(array &$list): void
{
    $list[] = 4;
}

$numbers = [1, 2, 3];
addCopy($numbers);
echo count($numbers), "\\n";
addItem($numbers);
echo count($numbers), "\\n";`,
      out: `3
4`,
    },
    'pl-recursion': {
      note: '20! still fits a whole number. After that the result becomes a decimal, close but not exact.',
      code: `<?php
function factorial(int $n): int|float
{
    return $n <= 1 ? 1 : $n * factorial($n - 1);
}

echo factorial(5), "\\n";
echo factorial(20), "\\n";
echo factorial(25), "\\n";`,
      out: `120
2432902008176640000
1.5511210043331E+25`,
    },
    'pl-closures': {
      note: '`fn` copies the variables it uses. `function` needs `use`, with `&` to change them.',
      code: `<?php
function counter(): Closure
{
    $count = 0;
    return function () use (&$count) {
        return ++$count;
    };
}

$tick = counter();
$tick();
$tick();
echo $tick(), "\\n";

$factor = 3;
$times = fn($n) => $n * $factor;
echo $times(5), "\\n";`,
      out: `3
15`,
    },
    'pl-memory': {
      note: '`=` copies an array but shares an object. After a request, all memory is given back.',
      code: `<?php
$a = [1, 2];
$b = $a;
$b[] = 3;
echo count($a), " ", count($b), "\\n";

$x = new stdClass();
$x->n = 1;
$y = $x;
$y->n = 2;
$z = clone $x;
$z->n = 3;
echo $x->n, " ", $z->n, "\\n";`,
      out: `2 3
2 3`,
    },
    'pl-structs': {
      note: 'A record is a small class; `readonly` locks its fields. Enums are built in.',
      code: `<?php
enum Level
{
    case Beginner;
    case Expert;
}

readonly class Student
{
    public function __construct(
        public string $name,
        public Level $level,
    ) {}
}

$asha = new Student("Asha", Level::Expert);
echo $asha->name, ": ", $asha->level->name, "\\n";
var_dump($asha == new Student("Asha", Level::Expert));`,
      out: `Asha: Expert
bool(true)`,
    },
    'pl-modules': {
      note: '`require` pulls a file in. A namespace keeps its names apart; real projects load with Composer.',
      code: `<?php
require __DIR__ . "/greeting.php";

use function Greeting\\hello;

echo hello("Asha"), "\\n";`,
      files: [{ name: 'greeting.php', code: `<?php
namespace Greeting;

function hello(string $name): string
{
    return "Hello, $name!";
}` }],
      out: 'Hello, Asha!',
    },
    'pl-testing': {
      note: 'PHPUnit is the usual tool, installed apart. `assert` is switched off on live servers, so compare and throw.',
      code: `<?php
function isLeap(int $year): bool
{
    return $year % 4 === 0 && $year % 100 !== 0
        || $year % 400 === 0;
}

$tests = [[2028, true], [1900, false], [2000, true]];
foreach ($tests as [$year, $expected]) {
    if (isLeap($year) !== $expected) {
        throw new Exception("wrong for $year");
    }
}
echo count($tests), " tests passed\\n";`,
      out: '3 tests passed',
    },
    'pl-projects': {
      note: 'An expense list: `arsort` sorts by value, largest first, and keeps the keys.',
      code: `<?php
$totals = [];
while (($line = fgets(STDIN)) !== false) {
    [$item, $price] = explode(" ", trim($line));
    $totals[$item] = ($totals[$item] ?? 0) + (int) $price;
}

arsort($totals);
foreach ($totals as $item => $sum) {
    printf("%-6s %4d\\n", $item, $sum);
}
echo "Total: ", array_sum($totals), "\\n";`,
      in: `tea 10
bus 25
tea 20`,
      out: `tea      30
bus      25
Total: 55`,
    },
    'pl-next-language': {
      note: 'The trap: `==` changes types first, so different texts can be equal. Always write `===`.',
      code: `<?php
var_dump("1e1" == "10");
var_dump("1e1" === "10");
var_dump(null == false);

$found = strpos("tea and milk", "tea");
echo $found ? "found\\n" : "not found?\\n";
echo $found !== false ? "found at $found\\n" : "not found\\n";`,
      out: `bool(true)
bool(false)
bool(true)
not found?
found at 0`,
    },
    'pl-first-program': {
      note: 'Code starts after `<?php`; anything before it is printed as it is. `echo` adds no line end.',
      code: `<?php
echo "Hello, Nexora!\\n";`,
      out: 'Hello, Nexora!',
    },
    'pl-variables': {
      note: `Every variable starts with \`$\`. Double quotes fill it in, single quotes don't.`,
      code: `<?php
$name = "Asha";
$age = 19;
$age += 1;
echo "$name is $age\\n";
echo '$name', "\\n";
echo gettype($age), "\\n";

$age = "twenty";
echo gettype($age), "\\n";`,
      out: `Asha is 20
$name
integer
string`,
    },
    'pl-numbers': {
      note: '`/` gives a decimal number when it has to; `intdiv` stays whole. Too large turns into a decimal.',
      code: `<?php
var_dump(7 / 2);
var_dump(6 / 2);
var_dump(intdiv(7, 2));
var_dump(-7 % 3);
var_dump(2 ** 10);
var_dump(PHP_INT_MAX + 1);`,
      out: `float(3.5)
int(3)
int(3)
int(-1)
int(1024)
float(9.223372036854776E+18)`,
    },
    'pl-bits': {
      note: 'The signs are the usual ones. `decbin` writes a number in binary.',
      code: `<?php
$a = 0b110;
$b = 0b011;
echo decbin($a & $b), "\\n";
echo decbin($a | $b), "\\n";
echo decbin($a ^ $b), "\\n";
echo 1 << 4, "\\n";`,
      out: `10
111
101
16`,
    },
    'pl-text': {
      note: 'A string is a row of bytes. For characters, use the functions that start with `mb_`.',
      code: `<?php
$word = "नदी";
echo strlen($word), "\\n";
echo mb_strlen($word), "\\n";
echo ord("A"), "\\n";
echo chr(98), "\\n";
echo "PHP"[0], mb_substr($word, 0, 1), "\\n";`,
      out: `9
3
65
b
Pन`,
    },
    'pl-input-output': {
      note: 'On a web page, input comes from `$_GET` and `$_POST`. In a terminal, read `STDIN`.',
      code: `<?php
$name = trim(fgets(STDIN));
[$a, $b] = explode(" ", trim(fgets(STDIN)));
echo "Hello, $name!\\n";
echo "Sum: ", $a + $b, "\\n";
printf("%.2f\\n", $a / 2);`,
      in: `Asha
3 4`,
      out: `Hello, Asha!
Sum: 7
1.50`,
    },
  },
}
export default php
