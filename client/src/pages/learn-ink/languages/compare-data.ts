/*
  What changes between languages, stop by stop: the same small job in each of
  the seven languages, what you type and what you get. "Your next language"
  (compare.ts) works out same, new words and trap from these pairs, so no label
  is ever typed by hand.

  Every line here is real: `node scripts/languages/compare/verify.mjs` compiles
  and runs one program per language that contains each piece of code as written
  and must print the result as written; what "won't compile" is given to the
  compiler, which must refuse it. `told` marks the few rows no program can
  show (undefined behaviour, promises the language doesn't make); their source is
  the language's own reference (docs/redesign/polish/research/languages-home.md).

  Plain data with no imports, so tests and scripts can read it in Node.
*/
export type CompareLang = 'python' | 'c' | 'cpp' | 'java' | 'js' | 'go' | 'rust'

/** [what you type, what you get]; null for the code means the language has no such thing, then what to write instead. */
export type Cell = readonly [code: string | null, result: string]

export interface Fact {
  id: string
  /** The small job, in plain words. */
  job: string
  /** Languages whose result can't be shown by running it. */
  told?: readonly CompareLang[]
  in: Record<CompareLang, Cell>
}

/** Results that mean the same thing are written the same way, so they compare equal. */
export const NO_COMPILE = "won't compile"
export const STOPS = 'stops with an error'
export const ANYTHING = 'anything can happen'

const every = ['python', 'c', 'cpp', 'java', 'js', 'go', 'rust'] as const

export const FACTS: Record<string, readonly Fact[]> = {
  'pl-first-program': [
    {
      id: 'print',
      job: 'Print a line',
      in: {
        python: ['print("Hi")', 'Hi'],
        c: ['printf("Hi\\n");', 'Hi'],
        cpp: ['std::cout << "Hi\\n";', 'Hi'],
        java: ['System.out.println("Hi");', 'Hi'],
        js: ['console.log("Hi");', 'Hi'],
        go: ['fmt.Println("Hi")', 'Hi'],
        rust: ['println!("Hi");', 'Hi'],
      },
    },
    {
      id: 'start',
      job: 'Where the program starts',
      told: every,
      in: {
        python: ['the first line of the file', 'top to bottom'],
        c: ['int main(void)', 'main runs first'],
        cpp: ['int main()', 'main runs first'],
        java: ['public static void main(String[] args)', 'main runs first'],
        js: ['the first line of the file', 'top to bottom'],
        go: ['func main()', 'main runs first'],
        rust: ['fn main()', 'main runs first'],
      },
    },
  ],
  'pl-variables': [
    {
      id: 'make',
      job: 'Make a variable',
      in: {
        python: ['x = 5', '5'],
        c: ['int x = 5;', '5'],
        cpp: ['int x = 5;', '5'],
        java: ['int x = 5;', '5'],
        js: ['let x = 5;', '5'],
        go: ['x := 5', '5'],
        rust: ['let x = 5;', '5'],
      },
    },
    {
      id: 'change',
      job: 'Give that variable a new value',
      in: {
        python: ['x = 6', '6'],
        c: ['x = 6;', '6'],
        cpp: ['x = 6;', '6'],
        java: ['x = 6;', '6'],
        js: ['x = 6;', '6'],
        go: ['x = 6', '6'],
        rust: ['x = 6;', NO_COMPILE],
      },
    },
    {
      id: 'retype',
      job: 'Put text into a variable that held a number',
      told: ['c'],
      in: {
        python: ['x = "six"', 'six'],
        c: ['x = "six";', 'a warning, then a wrong number'],
        cpp: ['x = "six";', NO_COMPILE],
        java: ['x = "six";', NO_COMPILE],
        js: ['x = "six";', 'six'],
        go: ['x = "six"', NO_COMPILE],
        rust: ['x = "six";', NO_COMPILE],
      },
    },
  ],
  'pl-numbers': [
    {
      id: 'divide',
      job: 'Divide two whole numbers',
      in: { python: ['7 / 2', '3.5'], c: ['7 / 2', '3'], cpp: ['7 / 2', '3'], java: ['7 / 2', '3'], js: ['7 / 2', '3.5'], go: ['7 / 2', '3'], rust: ['7 / 2', '3'] },
    },
    {
      id: 'remainder',
      job: 'Remainder of a negative number',
      in: { python: ['-7 % 3', '2'], c: ['-7 % 3', '-1'], cpp: ['-7 % 3', '-1'], java: ['-7 % 3', '-1'], js: ['-7 % 3', '-1'], go: ['-7 % 3', '-1'], rust: ['-7 % 3', '-1'] },
    },
    {
      id: 'overflow',
      job: 'Add 1 when x is 2147483647, in the everyday whole-number type',
      told: ['c', 'cpp'],
      in: {
        python: ['x + 1', '2147483648'],
        c: ['x + 1', ANYTHING],
        cpp: ['x + 1', ANYTHING],
        java: ['x + 1', '-2147483648'],
        js: ['x + 1', '2147483648'],
        go: ['x + 1', '2147483648'],
        rust: ['x + 1', STOPS],
      },
    },
  ],
  'pl-text': [
    {
      id: 'length',
      job: 'Length of "नमस्ते"',
      in: {
        python: ['len(s)', '6'],
        c: ['strlen(s)', '18'],
        cpp: ['s.length()', '18'],
        java: ['s.length()', '6'],
        js: ['s.length', '6'],
        go: ['len(s)', '18'],
        rust: ['s.len()', '18'],
      },
    },
    {
      id: 'join',
      job: 'Join two texts',
      in: {
        python: ['a + b', 'abcd'],
        c: ['strcat(a, b)', 'abcd'],
        cpp: ['a + b', 'abcd'],
        java: ['a + b', 'abcd'],
        js: ['a + b', 'abcd'],
        go: ['a + b', 'abcd'],
        rust: ['a + &b', 'abcd'],
      },
    },
    {
      id: 'textplus',
      job: 'Add a number to a text',
      told: ['c', 'cpp'],
      in: {
        python: ['"1" + 2', STOPS],
        c: ['"1" + 2', 'a position in memory, not text'],
        cpp: ['"1" + 2', 'a position in memory, not text'],
        java: ['"1" + 2', '12'],
        js: ['"1" + 2', '12'],
        go: ['"1" + 2', NO_COMPILE],
        rust: ['"1" + 2', NO_COMPILE],
      },
    },
  ],
  'pl-input-output': [
    {
      id: 'readnum',
      job: 'Read a whole number',
      in: {
        python: ['n = int(input())', '42'],
        c: ['scanf("%d", &n);', '42'],
        cpp: ['std::cin >> n;', '42'],
        java: ['n = in.nextInt();', '42'],
        js: ['n = Number(lines[0]);', '42'],
        go: ['fmt.Scan(&n)', '42'],
        rust: ['line.trim().parse()', '42'],
      },
    },
    {
      id: 'decimals',
      job: 'Print 3.14159 with two decimals',
      in: {
        python: ['f"{x:.2f}"', '3.14'],
        c: ['printf("%.2f\\n", x);', '3.14'],
        cpp: ['std::format("{:.2f}", x)', '3.14'],
        java: ['String.format("%.2f", x)', '3.14'],
        js: ['x.toFixed(2)', '3.14'],
        go: ['fmt.Printf("%.2f\\n", x)', '3.14'],
        rust: ['format!("{x:.2}")', '3.14'],
      },
    },
  ],
  'pl-conditions': [
    {
      id: 'and',
      job: 'Both must be true',
      in: { python: ['a and b', 'false'], c: ['a && b', 'false'], cpp: ['a && b', 'false'], java: ['a && b', 'false'], js: ['a && b', 'false'], go: ['a && b', 'false'], rust: ['a && b', 'false'] },
    },
    {
      id: 'zero',
      job: 'Use the number 0 as a condition',
      in: {
        python: ['if x:', 'counts as false'],
        c: ['if (x)', 'counts as false'],
        cpp: ['if (x)', 'counts as false'],
        java: ['if (x)', NO_COMPILE],
        js: ['if (x)', 'counts as false'],
        go: ['if x {', NO_COMPILE],
        rust: ['if x {', NO_COMPILE],
      },
    },
    {
      id: 'sametext',
      job: 'Compare two texts with the same letters',
      in: { python: ['a == b', 'true'], c: ['a == b', 'false'], cpp: ['a == b', 'true'], java: ['a == b', 'false'], js: ['a === b', 'true'], go: ['a == b', 'true'], rust: ['a == b', 'true'] },
    },
  ],
  'pl-if': [
    {
      id: 'chain',
      job: 'Try a second condition',
      in: {
        python: ['elif x > 1:', 'second'],
        c: ['else if (x > 1)', 'second'],
        cpp: ['else if (x > 1)', 'second'],
        java: ['else if (x > 1)', 'second'],
        js: ['else if (x > 1)', 'second'],
        go: ['else if x > 1 {', 'second'],
        rust: ['else if x > 1 {', 'second'],
      },
    },
    {
      id: 'pick',
      job: 'Pick one of two values in one line',
      in: {
        python: ['1 if ok else 0', '1'],
        c: ['ok ? 1 : 0', '1'],
        cpp: ['ok ? 1 : 0', '1'],
        java: ['ok ? 1 : 0', '1'],
        js: ['ok ? 1 : 0', '1'],
        go: [null, 'a plain if and else'],
        rust: ['if ok { 1 } else { 0 }', '1'],
      },
    },
    {
      id: 'fall',
      job: 'A matching case with no break, then another case',
      in: {
        python: ['case 1:', 'runs one case'],
        c: ['case 1:', 'runs both cases'],
        cpp: ['case 1:', 'runs both cases'],
        java: ['case 1:', 'runs both cases'],
        js: ['case 1:', 'runs both cases'],
        go: ['case 1:', 'runs one case'],
        rust: ['1 =>', 'runs one case'],
      },
    },
  ],
  'pl-loops': [
    {
      id: 'count',
      job: 'Count 0, 1, 2',
      in: {
        python: ['for i in range(3):', '0 1 2'],
        c: ['for (int i = 0; i < 3; i++)', '0 1 2'],
        cpp: ['for (int i = 0; i < 3; i++)', '0 1 2'],
        java: ['for (int i = 0; i < 3; i++)', '0 1 2'],
        js: ['for (let i = 0; i < 3; i++)', '0 1 2'],
        go: ['for i := range 3 {', '0 1 2'],
        rust: ['for i in 0..3 {', '0 1 2'],
      },
    },
    {
      id: 'while',
      job: 'Repeat while something is true',
      in: {
        python: ['while x > 0:', '2 1'],
        c: ['while (x > 0)', '2 1'],
        cpp: ['while (x > 0)', '2 1'],
        java: ['while (x > 0)', '2 1'],
        js: ['while (x > 0)', '2 1'],
        go: ['for x > 0 {', '2 1'],
        rust: ['while x > 0 {', '2 1'],
      },
    },
    {
      id: 'walk',
      job: 'Walk over a list holding 5 and 6 with one name',
      in: {
        python: ['for v in a:', '5 6'],
        c: [null, 'a counted loop'],
        cpp: ['for (int v : a)', '5 6'],
        java: ['for (int v : a)', '5 6'],
        js: ['for (const v in a)', '0 1'],
        go: ['for v := range a {', '0 1'],
        rust: ['for v in a {', '5 6'],
      },
    },
  ],
  'pl-functions': [
    {
      id: 'define',
      job: 'Define a function that adds',
      in: {
        python: ['def add(a, b):', '5'],
        c: ['int add(int a, int b)', '5'],
        cpp: ['int add(int a, int b)', '5'],
        java: ['int add(int a, int b)', '5'],
        js: ['function add(a, b)', '5'],
        go: ['func add(a, b int) int {', '5'],
        rust: ['fn add(a: i32, b: i32) -> i32 {', '5'],
      },
    },
    {
      id: 'default',
      job: 'Give a parameter a default value',
      in: {
        python: ['def hi(n=1):', '1'],
        c: [null, 'a second function'],
        cpp: ['int hi(int n = 1)', '1'],
        java: [null, 'a second method with the same name'],
        js: ['function hi(n = 1)', '1'],
        go: [null, 'a second function'],
        rust: [null, 'a second function'],
      },
    },
    {
      id: 'two',
      job: 'Return two values',
      in: {
        python: ['return a, b', '1 2'],
        c: [null, 'a struct'],
        cpp: ['return {a, b};', '1 2'],
        java: [null, 'a record'],
        js: ['return [a, b];', '1 2'],
        go: ['return a, b', '1 2'],
        rust: ['(a, b)', '1 2'],
      },
    },
  ],
  'pl-scope': [
    {
      id: 'after',
      job: 'Use a name after the if that made it',
      in: {
        python: ['if ok: y = 1', 'still there'],
        c: ['if (ok) { int y = 1; }', NO_COMPILE],
        cpp: ['if (ok) { int y = 1; }', NO_COMPILE],
        java: ['if (ok) { int y = 1; }', NO_COMPILE],
        js: ['if (ok) { let y = 1; }', STOPS],
        go: ['if ok { y := 1 }', NO_COMPILE],
        rust: ['if ok { let y = 1; }', NO_COMPILE],
      },
    },
    {
      id: 'shadow',
      job: 'Make x again inside an if: what is the outer x (1) afterwards?',
      in: {
        python: ['x = 2', '2'],
        c: ['int x = 2;', '1'],
        cpp: ['int x = 2;', '1'],
        java: ['int x = 2;', NO_COMPILE],
        js: ['let x = 2;', '1'],
        go: ['x := 2', '1'],
        rust: ['let x = 2;', '1'],
      },
    },
  ],
  'pl-passing': [
    {
      id: 'alias',
      job: 'Copy a list into b, change b: does a change?',
      in: {
        python: ['b = a', 'yes, it is one list'],
        c: ['b = a;', NO_COMPILE],
        cpp: ['b = a;', 'no, b is a copy'],
        java: ['b = a;', 'yes, it is one list'],
        js: ['b = a;', 'yes, it is one list'],
        go: ['b = a', 'yes, it is one list'],
        rust: ['b = a;', NO_COMPILE],
      },
    },
    {
      id: 'param',
      job: 'A function sets its number parameter to 9: the caller’s number (1) afterwards',
      in: { python: ['n = 9', '1'], c: ['n = 9;', '1'], cpp: ['n = 9;', '1'], java: ['n = 9;', '1'], js: ['n = 9;', '1'], go: ['n = 9', '1'], rust: ['n = 9;', '1'] },
    },
  ],
  'pl-recursion': [
    {
      id: 'self',
      job: 'A function calls itself',
      in: {
        python: ['n * fact(n - 1)', '120'],
        c: ['n * fact(n - 1)', '120'],
        cpp: ['n * fact(n - 1)', '120'],
        java: ['n * fact(n - 1)', '120'],
        js: ['n * fact(n - 1)', '120'],
        go: ['n * fact(n - 1)', '120'],
        rust: ['n * fact(n - 1)', '120'],
      },
    },
    {
      id: 'deep',
      job: 'Go 5,000 calls deep',
      in: {
        python: ['depth(5000)', STOPS],
        c: ['depth(5000)', '5000'],
        cpp: ['depth(5000)', '5000'],
        java: ['depth(5000)', '5000'],
        js: ['depth(5000)', '5000'],
        go: ['depth(5000)', '5000'],
        rust: ['depth(5000)', '5000'],
      },
    },
  ],
  'pl-closures': [
    {
      id: 'anon',
      job: 'A small function with no name',
      in: {
        python: ['lambda x: x + 1', '3'],
        c: [null, 'a named function'],
        cpp: ['[](int x) { return x + 1; }', '3'],
        java: ['x -> x + 1', '3'],
        js: ['x => x + 1', '3'],
        go: ['func(x int) int { return x + 1 }', '3'],
        rust: ['|x| x + 1', '3'],
      },
    },
    {
      id: 'remember',
      job: 'Make three functions in a loop, each giving back i',
      in: {
        python: ['lambda: i', '2 2 2'],
        c: [null, 'a struct that carries i'],
        cpp: ['[i] { return i; }', '0 1 2'],
        java: ['() -> i', NO_COMPILE],
        js: ['() => i', '0 1 2'],
        go: ['func() int { return i }', '0 1 2'],
        rust: ['move || i', '0 1 2'],
      },
    },
  ],
  'pl-arrays': [
    {
      id: 'add',
      job: 'Add 3 to the end of a list',
      in: {
        python: ['a.append(3)', '1 2 3'],
        c: [null, 'realloc a bigger block'],
        cpp: ['a.push_back(3);', '1 2 3'],
        java: ['a.add(3);', '1 2 3'],
        js: ['a.push(3);', '1 2 3'],
        go: ['a = append(a, 3)', '1 2 3'],
        rust: ['a.push(3);', '1 2 3'],
      },
    },
    {
      id: 'negative',
      job: 'Read position -1 of an array holding 1, 2, 3',
      told: ['c', 'cpp'],
      in: {
        python: ['a[-1]', '3'],
        c: ['a[-1]', ANYTHING],
        cpp: ['a[-1]', ANYTHING],
        java: ['a[-1]', STOPS],
        js: ['a[-1]', 'undefined'],
        go: ['a[-1]', NO_COMPILE],
        rust: ['a[-1]', NO_COMPILE],
      },
    },
    {
      id: 'past',
      job: 'Read position i, past the end',
      told: ['c', 'cpp'],
      in: { python: ['a[i]', STOPS], c: ['a[i]', ANYTHING], cpp: ['a[i]', ANYTHING], java: ['a[i]', STOPS], js: ['a[i]', 'undefined'], go: ['a[i]', STOPS], rust: ['a[i]', STOPS] },
    },
  ],
  'pl-strings': [
    {
      id: 'slice',
      job: 'Take a piece of "hello" using 1 and 3',
      in: {
        python: ['s[1:3]', 'el'],
        c: [null, 'memcpy the letters out'],
        cpp: ['s.substr(1, 3)', 'ell'],
        java: ['s.substring(1, 3)', 'el'],
        js: ['s.slice(1, 3)', 'el'],
        go: ['s[1:3]', 'el'],
        rust: ['&s[1..3]', 'el'],
      },
    },
    {
      id: 'setchar',
      job: 'Change the first letter of "hello"',
      in: {
        python: ['s[0] = "J"', STOPS],
        c: ["s[0] = 'J';", 'Jello'],
        cpp: ["s[0] = 'J';", 'Jello'],
        java: [null, 'a StringBuilder'],
        js: ['s[0] = "J";', 'hello'],
        go: ["s[0] = 'J'", NO_COMPILE],
        rust: ["s[0] = 'J';", NO_COMPILE],
      },
    },
  ],
  'pl-maps-sets': [
    {
      id: 'put',
      job: 'Store a value under a key',
      in: {
        python: ['m["a"] = 1', '1'],
        c: [null, 'write one, or use a library'],
        cpp: ['m["a"] = 1;', '1'],
        java: ['m.put("a", 1);', '1'],
        js: ['m.set("a", 1);', '1'],
        go: ['m["a"] = 1', '1'],
        rust: ['m.insert("a", 1);', '1'],
      },
    },
    {
      id: 'missing',
      job: 'Look up a key that isn’t there',
      in: {
        python: ['m["z"]', STOPS],
        c: [null, 'write one, or use a library'],
        cpp: ['m["z"]', '0, and the key is added'],
        java: ['m.get("z")', 'null'],
        js: ['m.get("z")', 'undefined'],
        go: ['m["z"]', '0'],
        rust: ['m["z"]', STOPS],
      },
    },
    {
      id: 'order',
      job: 'The order you walk over the everyday map',
      told: every,
      in: {
        python: ['dict', 'the order you added'],
        c: [null, 'write one, or use a library'],
        cpp: ['std::unordered_map', 'no promised order'],
        java: ['HashMap', 'no promised order'],
        js: ['Map', 'the order you added'],
        go: ['map', 'no promised order'],
        rust: ['HashMap', 'no promised order'],
      },
    },
  ],
  'pl-iteration': [
    {
      id: 'double',
      job: 'Double every value',
      in: {
        python: ['[x * 2 for x in a]', '2 4 6'],
        c: [null, 'a loop'],
        cpp: ['a | std::views::transform(twice)', '2 4 6'],
        java: ['a.stream().map(x -> x * 2)', '2 4 6'],
        js: ['a.map(x => x * 2)', '2 4 6'],
        go: [null, 'a loop'],
        rust: ['a.iter().map(|x| x * 2)', '2 4 6'],
      },
    },
    {
      id: 'sort',
      job: 'Sort 10, 9 and 1',
      in: {
        python: ['a.sort()', '1 9 10'],
        c: ['qsort(a, 3, sizeof *a, cmp);', '1 9 10'],
        cpp: ['std::ranges::sort(a);', '1 9 10'],
        java: ['Collections.sort(a);', '1 9 10'],
        js: ['a.sort();', '1 10 9'],
        go: ['slices.Sort(a)', '1 9 10'],
        rust: ['a.sort();', '1 9 10'],
      },
    },
  ],
  'pl-memory': [
    {
      id: 'free',
      job: 'Give memory back',
      told: every,
      in: {
        python: ['nothing to write', 'the language does it, once nothing uses it'],
        c: ['free(p);', 'you do it, exactly once'],
        cpp: ['nothing to write', 'its owner does it, at the closing brace'],
        java: ['nothing to write', 'the language does it, once nothing uses it'],
        js: ['nothing to write', 'the language does it, once nothing uses it'],
        go: ['nothing to write', 'the language does it, once nothing uses it'],
        rust: ['nothing to write', 'its owner does it, at the closing brace'],
      },
    },
  ],
}
