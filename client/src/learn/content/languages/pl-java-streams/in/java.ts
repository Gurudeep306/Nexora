import type { LangPack } from '../../pack'
import { arrange, java, mistake } from '../../javaProgram'
import { prog } from '../../prog'

/* Streams and Optional. Outputs and messages are recorded from real runs. */

const pack: LangPack = {
  lang: 'java',
  animations: {
    'pl-java-st-group': prog`
// {=s}                     @start
words.stream()
  .collect(Collectors
    .groupingBy(            // @group
      String::length));
// a Map<Integer,
//       List<String>>      @after
`,
    'pl-java-st-one': prog`
Stream.of({=a})             // @start
  .filter(x -> x > 3)       // @filter
  // .sorted()? {=s}        @sorted
  .forEach(                 // @print
    System.out::println);
// done                     @after
`,
    'pl-java-st-flat': prog`
// {=s}                     @start
orders.stream()
  .flatMap(o ->
    o.items().stream())     // @flat
  .toList();
// one list                 @after
`,
    'pl-java-st-maybe': prog`
// prices: {=a}             @start
int r = prices.stream()
  .filter(p -> p > {=x})    // @look
  .findFirst()              // @box
  .map(p -> p / 2)          // @map
  .orElse(0);               // @or
`,
  },
  syntax: {
    collectors: [
      'words.stream()',
      ['.toList()', 'a list you can’t change'],
      ';\nwords.stream().collect(',
      ['Collectors.joining(", ")', 'one text'],
      ');\nwords.stream().collect(',
      ['Collectors.groupingBy(String::length)', 'a map: length to list of words'],
      ');\nwords.stream().collect(Collectors.groupingBy(\n    String::length, ',
      ['TreeMap::new', 'which kind of map'],
      ', ',
      ['Collectors.counting()', 'what to do with each group'],
      '));',
    ],
    infinite: [
      ['Stream.iterate(1, x -> x * 2)', '1, 2, 4, 8 … without an end'],
      '\n    ',
      ['.limit(5)', 'stop after five'],
      '.toList();\n\n',
      ['Stream.iterate(1, x -> x < 100, x -> x * 2)', 'like a for loop: start, while, step'],
      ';\n\nIntStream',
      ['.rangeClosed(1, 10)', '1 to 10, both included'],
      '.sum();\n\nstream',
      ['.takeWhile(x -> x < 50)', 'stop at the first that fails'],
      ';',
    ],
    flat: [
      'orders.stream()\n    ',
      ['.flatMap(o -> o.items().stream())', 'for each item a stream; all become one'],
      '\n    ',
      ['.distinct()', 'each only once'],
      '\n    .toList();\n\n',
      ['Arrays.stream(line.split(" "))', 'an array becomes a stream'],
      ';\n',
      ['text.chars()', 'the characters, but as ints'],
      ';',
    ],
    opt: [
      ['Optional<User>', 'a user, or nothing'],
      ' box = findUser(7);\n\nbox',
      ['.map(User::name)', 'works on what is inside, if there is something'],
      '\n   ',
      ['.orElse("nobody")', 'opens the box, with a spare value'],
      ';\nbox',
      ['.ifPresent(System.out::println)', 'only if it is full'],
      ';\nbox',
      ['.orElseThrow()', 'must be there, or an exception'],
      ';\n\n',
      ['Optional.ofNullable(x)', 'a box from something that may be null'],
      ';',
    ],
  },
  bridge: {},
  labs: {
    counting: {
      code: java('var words = List.of("fig", "egg", "plum");\nSystem.out.println(words.stream()\n        .collect(Collectors.groupingBy(String::length, Collectors.counting())));', { uses: 'util.List util.stream.Collectors' }),
      out: '{3=2, 4=1}\n',
    },
    peek: {
      code: java('int first = Stream.of(1, 2, 3, 4, 5)\n        .peek(x -> System.out.println("saw " + x))\n        .filter(x -> x > 2)\n        .findFirst()\n        .orElse(0);\nSystem.out.println("first: " + first);', { uses: 'util.stream.Stream' }),
      out: 'saw 1\nsaw 2\nsaw 3\nfirst: 3\n',
    },
    'map-or-flat': {
      code: java('var lines = List.of("to be", "or not");\nlong a = lines.stream().map(l -> l.split(" ")).count();\nlong b = lines.stream().flatMap(l -> Arrays.stream(l.split(" "))).count();\nSystem.out.println(a + " " + b);', { uses: 'util.Arrays util.List' }),
      out: '2 4\n',
    },
    eager: {
      code: java('Optional<String> user = Optional.of("Asha");\nSystem.out.println(user.orElse(guest()));\nSystem.out.println(user.orElseGet(() -> guest()));', { uses: 'util.Optional', helpers: 'static String guest() {\n    System.out.println("making a guest");\n    return "Guest";\n}' }),
      out: 'making a guest\nAsha\nAsha\n',
    },
  },
  breaks: {
    'same-key': mistake(
      java('var words = List.of("tea", "egg", "tea");\nvar length = words.stream()\n        .collect(Collectors.toMap(w -> w, String::length));\nSystem.out.println(length);', { uses: 'util.List util.stream.Collectors' }),
      'Collectors.toMap(w -> w, String::length)',
      [['toMap(w -> w, String::length)', 'toMap(w -> w, String::length, (a, b) -> a)']],
      {
        kind: 'runtime',
        shows: 'Exception in thread "main" java.lang.IllegalStateException: Duplicate key tea (attempted merging values 3 and 3)',
        match: 'java.lang.IllegalStateException: Duplicate key tea (attempted merging values 3 and 3)',
        why: 'tea comes twice, and toMap won’t guess which value to keep. The third argument tells it. (distinct() before collect works too.)',
        out: '{tea=3, egg=3}\n',
      },
    ),
    twice: mistake(
      java('List<Integer> xs = List.of(7, 2, 9);\nvar big = xs.stream().filter(x -> x > 5);\nSystem.out.println(big.count());\nSystem.out.println(big.toList());', { uses: 'util.List' }),
      ['System.out.println(big.toList())', 'var big'],
      [['.filter(x -> x > 5);', '.filter(x -> x > 5).toList();'], ['big.count()', 'big.size()'], ['big.toList()', 'big']],
      {
        kind: 'runtime',
        shows: '2\nException in thread "main" java.lang.IllegalStateException: stream has already been operated upon or closed',
        match: 'java.lang.IllegalStateException: stream has already been operated upon or closed',
        why: 'count has used the stream up. A stream runs once. Need it twice? Keep a list, and make a new stream each time.',
        out: '2\n[7, 9]\n',
      },
    ),
    chars: mistake(
      java('System.out.println("abc".chars()\n        .mapToObj(c -> c)\n        .toList());'),
      '.mapToObj(c -> c)',
      [['c -> c', 'c -> (char) c']],
      {
        kind: 'wrong',
        shows: '[97, 98, 99]\n',
        why: 'chars gives the letters as ints. Turn each one back with (char).',
        out: '[a, b, c]\n',
      },
    ),
    get: mistake(
      java('var marks = Map.of("Asha", 80, "Ravi", 75);\nString best = marks.keySet().stream()\n        .filter(n -> marks.get(n) > 90)\n        .findFirst()\n        .get();\nSystem.out.println(best);', { uses: 'util.Map' }),
      '.get();',
      [['.get();', '.orElse("nobody");']],
      {
        kind: 'runtime',
        shows: 'Exception in thread "main" java.util.NoSuchElementException: No value present',
        match: 'java.util.NoSuchElementException: No value present',
        why: 'The box is empty, and get insists on a value. orElse has an answer ready for that case.',
        out: 'nobody\n',
      },
    ),
  },
  arrange: {
    join: arrange(['String line = names.stream()', '        .filter(n -> n.length() {{>|<}} 4)', '        .collect(Collectors.{{joining|groupingBy}}(", "));', 'System.out.println(line);'], 'Meera, Priya\n', { uses: 'util.List util.stream.Collectors', first: 'var names = List.of("Meera", "Dev", "Priya", "Asha");' }),
    doubling: arrange(['var powers = Stream.iterate(1, x -> x * 2)', '        .{{filter|takeWhile}}(x -> x > 10)', '        .{{limit|skip}}(5)', '        .toList();', 'System.out.println(powers);'], '[16, 32, 64, 128, 256]\n', { uses: 'util.stream.Stream' }),
  },
  makes: {
    totals: {
      starter: java('Scanner in = new Scanner(System.in);\nList<Sale> sales = new ArrayList<>();\nwhile (in.hasNext()) sales.add(new Sale(in.next(), in.nextInt()));\nMap<String, Integer> total = new TreeMap<>();\n// your code here: fill total\ntotal.forEach((city, sum) -> System.out.println(city + " " + sum));', { uses: 'util.* util.stream.Collectors', types: 'record Sale(String city, int amount) {}' }),
      idiom: 'With `import static java.util.stream.Collectors.*`, it reads `groupingBy(…, summingInt(…))`.',
    },
    primes: {
      starter: java('Scanner in = new Scanner(System.in);\nint n = in.nextInt();\nint from = in.nextInt();\n// your code here', { uses: 'util.Scanner util.stream.IntStream', helpers: 'static boolean isPrime(int x) {\n    return x > 1 && IntStream.rangeClosed(2, (int) Math.sqrt(x)).noneMatch(d -> x % d == 0);\n}' }),
      idiom: 'An endless stream needs no upper limit guessed in advance. limit does the stopping.',
    },
    vocabulary: {
      starter: java('Scanner in = new Scanner(System.in);\nList<String> lines = new ArrayList<>();\nwhile (in.hasNextLine()) lines.add(in.nextLine());\n// your code here', { uses: 'util.*' }),
      idiom: 'Each stage gets a line of its own. Then a stream reads like a recipe.',
    },
    'first-with': {
      starter: java('Scanner in = new Scanner(System.in);\nList<String> names = List.of(in.nextLine().split(" "));\nwhile (in.hasNext()) {\n    String start = in.next();\n    // your code here\n}', { uses: 'util.List util.Scanner' }),
      idiom: 'Keep the box closed as long as you can: map, filter, and orElse only at the end.',
    },
  },
}
export default pack
