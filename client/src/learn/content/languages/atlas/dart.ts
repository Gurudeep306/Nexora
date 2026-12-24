import type { AtlasLanguage } from '@/pages/learn-ink/languages/atlas'

const dart: AtlasLanguage = {
  ready: true,
  version: 'Dart 3.7',
  line: 'The language of Flutter: one program for phones, the web and the desktop.',
  about: {
    why: 'Google made Dart in 2011 for large web apps, where optional types help a team keep order. Flutter later gave it its main job.',
    use: 'Phone, web and desktop apps made with Flutter, all from one program.',
    not: 'Work without Flutter. Few servers and few command line tools are written in Dart.',
  },
  docs: [
    { label: 'Dart documentation', href: 'https://dart.dev/language' },
    { label: 'Effective Dart', href: 'https://dart.dev/effective-dart' },
    { label: 'Where Dart came from', href: 'https://blog.chromium.org/2011/10/dart-language-for-structured.html' },
  ],
  stops: {
    'pl-arrays': {
      note: 'A `List` grows by itself. Past the end is an error. `...` pours one list into another.',
      code: `void main() {
  final nums = [3, 1, 4];
  nums.add(5);
  print('\${nums.first} \${nums.last} \${nums.length}');
  print(nums.removeLast());
  print(nums.sublist(1));
  print([0, ...nums, if (nums.length > 2) 9]);

  try {
    print(nums[99]);
  } on RangeError {
    print('no place 99');
  }
}`,
      out: `3 5 4
5
[1, 4]
[0, 3, 1, 4, 9]
no place 99`,
    },
    'pl-grids': {
      note: '`List.generate` makes a new row each time. `List.filled` would put the same row in twice.',
      code: `void main() {
  final grid = List.generate(2, (_) => List.filled(3, 0));
  grid[0][1] = 5;
  for (final row in grid) {
    print(row.join(' '));
  }

  final shared = List.filled(2, [0, 0]);
  shared[0][0] = 9;
  print(shared);
}`,
      out: `0 5 0
0 0 0
[[9, 0], [9, 0]]`,
    },
    'pl-strings': {
      note: 'Strings never change. To build a long one piece by piece, use a `StringBuffer`.',
      code: `void main() {
  const s = 'red,green,blue';
  print(s.split(','));
  print(s.substring(4, 9));
  print(s.toUpperCase());
  print(s.replaceFirst('red', 'pink'));
  print(s.contains('blue'));

  final buffer = StringBuffer();
  for (var i = 0; i < 3; i++) {
    buffer.write('$i;');
  }
  print(buffer);
}`,
      out: `[red, green, blue]
green
RED,GREEN,BLUE
pink,green,blue
true
0;1;2;`,
    },
    'pl-maps-sets': {
      note: '`{ }` with pairs is a map, with single items a set, and empty a map. Both keep the order you added things in.',
      code: `void main() {
  final counts = <String, int>{};
  for (final w in ['tea', 'milk', 'tea']) {
    counts[w] = (counts[w] ?? 0) + 1;
  }
  print(counts);
  print(counts['sugar']);
  print(counts.containsKey('tea'));

  final seen = {...[1, 2, 2, 3]};
  print(seen.length);
}`,
      out: `{tea: 2, milk: 1}
null
true
3`,
    },
    'pl-iteration': {
      note: '`where` is filter. Nothing runs until someone asks for the items.',
      code: `void main() {
  final nums = [1, 2, 3, 4];
  final squares = nums.where((n) => n.isEven).map((n) => n * n);
  print(squares.toList());
  print(nums.reduce((a, n) => a * n));
  print([for (final n in nums) if (n > 2) n * 10]);

  for (final (i, w) in ['a', 'b'].indexed) {
    print('$i $w');
  }
}`,
      out: `[4, 16]
24
[30, 40]
0 a
1 b`,
    },
    'pl-conditions': {
      note: `A condition must be a real \`bool\`: \`if (0)\` won't compile. \`??\` fills in for \`null\`.`,
      code: `void main() {
  final age = 16;
  print(age >= 13 && age <= 19);
  print(!(age > 18));
  print('abc' == 'ab' + 'c');

  String? name;
  print(name ?? 'nobody');
  print(name?.length);
}`,
      out: `true
true
true
nobody
null`,
    },
    'pl-if': {
      note: '`switch` can give back a value and test ranges. `_` is everything else.',
      code: `void main() {
  final marks = 72;
  if (marks >= 40) {
    print('pass');
  } else {
    print('fail');
  }

  final grade = switch (marks) {
    >= 90 => 'A',
    >= 60 && < 90 => 'B',
    _ => 'C',
  };
  print(grade);
}`,
      out: `pass
B`,
    },
    'pl-loops': {
      note: 'The `for` of C, and `for (final x in list)` for the items.',
      code: `void main() {
  for (var i = 1; i <= 3; i++) {
    print(i);
  }

  for (final n in [5, 4, 3, 2, 1]) {
    if (n == 4) continue;
    if (n == 2) break;
    print('n = $n');
  }

  var n = 20;
  while (n > 3) {
    n ~/= 2;
  }
  print(n);
}`,
      out: `1
2
3
n = 5
n = 3
2`,
    },
    'pl-patterns': {
      note: `Text times a number repeats it. \`print\` always ends the line; \`stdout.write\` doesn't.`,
      code: `import 'dart:io';

void main() {
  for (var row = 1; row <= 4; row++) {
    print('*' * row);
  }

  for (var row = 1; row <= 3; row++) {
    for (var col = 1; col <= row; col++) {
      stdout.write('$col ');
    }
    print('');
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
      note: 'The compiler checks types first, so nothing runs. The `^` points at the exact place.',
      code: `int total(List<int> prices) {
  return prices.fold(0, (a, b) => a + b);
}

void main() {
  print(total([10, 20]));
  print(total([10, '20']));
}`,
      err: `main.dart:7:20: Error: A value of type 'String' can't be assigned to a variable of type 'int'.
  print(total([10, '20']));
                   ^`,
    },
    'pl-errors': {
      note: '`on` catches one kind of error, `catch (e)` gives you the object.',
      code: `int readAge(String text) {
  final age = int.tryParse(text);
  if (age == null) throw FormatException('not a number: $text');
  return age;
}

void main() {
  for (final text in ['20', 'abc']) {
    try {
      print(readAge(text));
    } on FormatException catch (e) {
      print('Problem: \${e.message}');
    } finally {
      print('checked $text');
    }
  }
}`,
      out: `20
checked 20
Problem: not a number: abc
checked abc`,
    },
    'pl-files': {
      note: 'These calls wait for the disk. Without `Sync` in the name they need `await`.',
      code: `import 'dart:io';

Future<void> main() async {
  final file = File('notes.txt');
  file.writeAsStringSync('first line\\nsecond line\\n');

  for (final line in await file.readAsLines()) {
    print(line.toUpperCase());
  }

  file.deleteSync();
  print(file.existsSync());
}`,
      out: `FIRST LINE
SECOND LINE
false`,
    },
    'pl-functions': {
      note: '`=>` is short for one result. Parameters in `{ }` are given by name.',
      code: `int area(int width, [int height = 1]) => width * height;

String greet({required String name, String mark = '!'}) {
  return 'Hello, $name$mark';
}

(int, int) minMax(List<int> nums) {
  final sorted = [...nums]..sort();
  return (sorted.first, sorted.last);
}

void main() {
  print(area(3, 4));
  print(area(3));
  print(greet(name: 'Asha'));
  final (low, high) = minMax([4, 9, 2]);
  print('$low to $high');
}`,
      out: `12
3
Hello, Asha!
2 to 9`,
    },
    'pl-scope': {
      note: 'Names live in their block. An inner name may hide an outer one.',
      code: `var total = 10;

void change() {
  var total = 99;
  print(total);
}

void main() {
  change();
  print(total);
  for (var i = 0; i < 3; i++) {
    total += i;
  }
  print(total);
}`,
      out: `99
10
13`,
    },
    'pl-passing': {
      note: 'A function gets the same object, not a copy. `=` inside only moves its own name.',
      code: `void addItem(List<int> list) {
  list.add(4);
}

void replace(List<int> list) {
  list = [0];
  print(list);
}

void main() {
  final numbers = [1, 2, 3];
  addItem(numbers);
  replace(numbers);
  print(numbers);
}`,
      out: `[0]
[1, 2, 3, 4]`,
    },
    'pl-recursion': {
      note: `Whole numbers overflow silently at 64 bits; on the web they are JavaScript's numbers. \`BigInt\` keeps every digit.`,
      code: `int factorial(int n) => n <= 1 ? 1 : n * factorial(n - 1);

BigInt exact(int n) =>
    n <= 1 ? BigInt.one : BigInt.from(n) * exact(n - 1);

void main() {
  print(factorial(5));
  print(factorial(25));
  print(exact(25));
}`,
      out: `120
7034535277573963776
15511210043330985984000000`,
    },
    'pl-closures': {
      note: 'A function is a value of a type like `int Function()`. It keeps the variables around it.',
      code: `int Function() counter() {
  var count = 0;
  return () => ++count;
}

void main() {
  final tick = counter();
  tick();
  tick();
  print(tick());

  int twice(int n) => n * 2;
  print([1, 2, 3].map(twice).toList());
}`,
      out: `3
[2, 4, 6]`,
    },
    'pl-memory': {
      note: '`=` shares, `[...a]` copies. `==` on lists asks whether it is the same list.',
      code: `void main() {
  final a = [1, 2];
  final b = a;
  final c = [...a];
  b.add(3);
  print('$a $c');
  print(identical(a, b));
  print(a == [1, 2, 3]);
}`,
      out: `[1, 2, 3] [1, 2]
true
false`,
    },
    'pl-structs': {
      note: 'A record `(…)` is compared by its values. Two objects of a class are equal only if they are the same one.',
      code: `enum Level { beginner, expert }

class Student {
  Student(this.name, this.level);
  final String name;
  Level level;
}

void main() {
  final p = (x: 1, y: 2);
  print(p.x);
  print(p == (x: 1, y: 2));

  final asha = Student('Asha', Level.beginner);
  asha.level = Level.expert;
  print('\${asha.name}: \${asha.level.name}');
  print(asha == Student('Asha', Level.expert));
}`,
      out: `1
true
Asha: expert
false`,
    },
    'pl-modules': {
      note: 'Every file is a library. A name that starts with `_` stays inside its file.',
      code: `import 'dart:math' as math;
import 'greeting.dart';

void main() {
  print(hello('Asha'));
  print(math.max(3, 9));
}`,
      files: [{ name: 'greeting.dart', code: `String hello(String name) => '$_word, $name!';

const _word = 'Hello';` }],
      out: `Hello, Asha!
9`,
    },
    'pl-testing': {
      note: '`package:test` is the usual tool. `assert` is skipped in finished apps, so a test has to compare and throw.',
      code: `bool isLeap(int year) =>
    year % 4 == 0 && year % 100 != 0 || year % 400 == 0;

void main() {
  const cases = {2028: true, 1900: false, 2000: true};
  cases.forEach((year, expected) {
    if (isLeap(year) != expected) {
      throw StateError('wrong for $year');
    }
  });
  print('\${cases.length} tests passed');
}`,
      out: '3 tests passed',
    },
    'pl-projects': {
      note: 'An expense list: `update` adds to a total or starts it.',
      code: `import 'dart:io';

void main() {
  final totals = <String, int>{};
  String? line;
  while ((line = stdin.readLineSync()) != null) {
    final [item, price] = line!.split(' ');
    final n = int.parse(price);
    totals.update(item, (sum) => sum + n, ifAbsent: () => n);
  }

  final rows = totals.entries.toList()
    ..sort((a, b) => b.value.compareTo(a.value));
  for (final MapEntry(:key, :value) in rows) {
    print('\${key.padRight(6)} \${'$value'.padLeft(4)}');
  }
  print('Total: \${totals.values.reduce((a, b) => a + b)}');
}`,
      in: `tea 10
bus 25
tea 20`,
      out: `tea      30
bus      25
Total: 55`,
    },
    'pl-next-language': {
      note: 'The trap: `final` locks the name, not the list. `const` locks both.',
      code: `void main() {
  final list = [1, 2];
  list.add(3);
  print(list);

  const locked = [1, 2];
  try {
    locked.add(3);
  } on UnsupportedError catch (e) {
    print(e.message);
  }
}`,
      out: `[1, 2, 3]
Cannot add to an unmodifiable list`,
    },
    'pl-first-program': {
      note: 'Every program starts in `main`. Lines end with a semicolon.',
      code: `void main() {
  print('Hello, Nexora!');
}`,
      out: 'Hello, Nexora!',
    },
    'pl-variables': {
      note: '`var` works out the type and keeps it. `final` is set once. A type with `?` may be `null`.',
      code: `void main() {
  var age = 19;
  final name = 'Asha';
  age += 1;
  print('$name is $age');
  print(age.runtimeType);

  String? nick;
  print(nick);
  nick = 'Ash';
  print(nick.length);
}`,
      out: `Asha is 20
int
null
3`,
    },
    'pl-numbers': {
      note: '`/` always gives a `double`; `~/` stays whole. `%` is never below 0. The 64-bit limit is that of apps, not of the web.',
      code: `void main() {
  print(7 / 2);
  print(7 ~/ 2);
  print(-7 % 3);
  print(-7.remainder(3));
  print(0.1 + 0.2);
  print(9223372036854775807 + 1);
  print(BigInt.two.pow(100));
}`,
      out: `3.5
3
2
-1
0.30000000000000004
-9223372036854775808
1267650600228229401496703205376`,
    },
    'pl-bits': {
      note: 'The signs are the usual ones. `toRadixString(2)` writes binary.',
      code: `void main() {
  final a = 6, b = 3;
  print((a & b).toRadixString(2));
  print((a | b).toRadixString(2));
  print((a ^ b).toRadixString(2));
  print(1 << 4);
  print(int.parse('110', radix: 2));
}`,
      out: `10
111
101
16
6`,
    },
    'pl-text': {
      note: '`length` counts UTF-16 pieces, not what you see. `runes` walks over whole characters.',
      code: `import 'dart:convert';

void main() {
  const word = 'नदी';
  print(word.length);
  print(utf8.encode(word).length);
  print('😀'.length);
  print('😀'.runes.length);
  print('A'.codeUnitAt(0));
  print(String.fromCharCode(98));
}`,
      out: `3
9
2
1
65
b`,
    },
    'pl-input-output': {
      note: '`readLineSync` may give `null` at the end of the input; `!` says: there is a line.',
      code: `import 'dart:io';

void main() {
  final name = stdin.readLineSync()!;
  final [a, b] =
      stdin.readLineSync()!.split(' ').map(int.parse).toList();
  print('Hello, $name!');
  stdout.write('Sum: \${a + b}\\n');
  print((a / 2).toStringAsFixed(2));
}`,
      in: `Asha
3 4`,
      out: `Hello, Asha!
Sum: 7
1.50`,
    },
  },
}
export default dart
