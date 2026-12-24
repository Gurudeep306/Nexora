import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Iterators, views and functions that remember, in C++20. Outputs are recorded from real runs. */

/** A whole program: the headers it needs, helpers above main, and the lines of main. */
export const main = (heads: string[], body: string, above = '') => `${[...heads, 'iostream'].sort().map((h) => `#include <${h}>\n`).join('')}\n${above}int main() {\n${body}}\n`
/** The same program up to where the lines to arrange go. */
const open = (heads: string[], body = '', above = '') => main(heads, body, above).slice(0, -'\n}\n'.length)
export const NUMS = '    std::vector<int> xs;\n    for (int x; std::cin >> x;) xs.push_back(x);\n'
const FIB = prog`
auto fib() {
    return [a = 0L, b = 1L]() mutable {
        long now = a;
        a = b;
        b += now;
        return now;
    };
}

`

const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-it-next': prog`
auto it = xs.begin();   // @start
while (it != xs.end()) { // @done
    std::cout << *it << "\n";
    ++it;               // @next
}
// for (int x : xs) does the same
`,
    'pl-it-zip': prog`
auto n = std::min(a.size(),
                  b.size()); // @start
for (size_t i = 0; i < n; i++) {
    pairs.push_back(
        {a[i], b[i]});  // @pair
}
std::cout << n;         // @stop
`,
    'pl-it-ride': prog`
auto line = xs          // @start
    | views::filter(odd)    // @filter,skip
    | views::transform(sq); // @map
int total = 0;
for (int s : line)
    total += s;         // @reduce
std::cout << total;     // @after
`,
    'pl-it-lazy': prog`
auto line = nums        // @start
    | views::filter(odd)    // @filter,skip
    | views::transform(sq); // @map
for (int s : line)      // @none
    if (s > limit) {    // @look
        std::cout << s; // @find
        break;
    }
`,
    'pl-it-gen': prog`
auto next = [a = 0L,
             b = 1L]() mutable { // @start
    long now = a;
    a = b;
    b += now;
    return now;         // @yield
};
for (int i = 0; i < k; i++)
    std::cout << next() << "\n";
// nobody calls it again   @stop
`,
  },
  syntax: {
    next: [
      'auto it = ',
      ['xs.begin()', 'an iterator: it stands on the first item'],
      ';\nwhile (it != ',
      ['xs.end()', 'one place past the last item'],
      ') {\n    std::cout << ',
      ['*it', 'the item it stands on'],
      ' << "\\n";\n    ',
      ['++it', 'move on to the next'],
      ';\n}\n\n',
      ['for (int x : xs)', 'does all of the above for you'],
      ' std::cout << x << "\\n";',
    ],
    pairs: [
      'auto n = ',
      ['std::min(names.size(), marks.size())', 'stop at the shorter one'],
      ';\nfor (std::size_t i = 0; i < n; i++) {\n    std::cout << ',
      ['i + 1', 'the position, counted from 1'],
      ' << ". " << ',
      ['names[i]', 'one from the first list'],
      ' << " " << ',
      ['marks[i]', 'its partner in the second'],
      ' << "\\n";\n}',
    ],
    chain: [
      'auto squares = xs\n    ',
      ['|', 'hands the values on to the next station'],
      ' ',
      ['std::views::filter(odd)', 'keep those for which odd says true'],
      '\n    | ',
      ['std::views::transform(square)', 'map: change each one'],
      ';\nint total = 0;\nfor (int s : squares) ',
      ['total += s', 'reduce: many become one'],
      ';',
    ],
    lazy: [
      'auto squares = ',
      ['std::views::iota(1)', '1, 2, 3, … without an end'],
      '\n    | std::views::filter(odd)\n    | std::views::transform(square)',
      [';', 'nothing has run yet'],
      '\nfor (int s : ',
      ['squares', 'now it runs, one number at a time'],
      ') {\n    if (s > 50) {\n        std::cout << s << "\\n";\n        ',
      ['break', 'found: no number after it is touched'],
      ';\n    }\n}',
    ],
    gen: [
      'auto next = [',
      ['a = 0L, b = 1L', 'its own variables: they stay between calls'],
      ']() ',
      ['mutable', 'it may change them'],
      ' {\n    long now = a;\n    ',
      ['a = b', 'get ready for the next call'],
      ';\n    b += now;\n    return now;\n};\nstd::cout << ',
      ['next()', 'each call hands out one more number'],
      ';',
    ],
  },
  bridge: {
    next: {
      code: 'auto it = xs.begin();\nint x = *it++;\nstd::cout << x;',
      rows: {
        get: { code: 'auto it = xs.begin();', look: 'begin()' },
        next: { code: '*it++', look: '*it++' },
        none: { code: 'it == xs.end()', look: '== end', means: 'compare' },
        each: { code: 'for (int x : xs)', look: 'for (:)' },
      },
    },
    pairs: {
      code: 'for (std::size_t i = 0; i < names.size(); i++) {\n    std::cout << names[i] << " " << marks[i] << "\\n";\n}',
      rows: {
        index: { code: 'for (std::size_t i = 0; i < n; i++)', look: 'for (;;)' },
        zip: { code: 'a[i], b[i]', look: 'one position', means: 'yours', note: 'C++23 adds `std::views::zip`.' },
        sort: { code: 'std::ranges::sort(xs, std::greater{});', look: 'std::sort', means: 'in place' },
        back: { code: 'xs | std::views::reverse', look: 'views::reverse' },
      },
    },
    chain: {
      code: 'int total = 0;\nfor (int s : xs | std::views::filter(odd) | std::views::transform(square)) total += s;\nstd::cout << total;',
      rows: {
        keep: { code: 'std::views::filter(odd)', look: 'views::filter' },
        change: { code: 'std::views::transform(square)', look: 'transform' },
        fold: { code: 'total += s;', look: '+=', note: 'Or `std::accumulate`. C++23 adds `fold_left`.' },
        collect: { code: 'std::ranges::copy(line, std::back_inserter(out));', look: 'copy', note: 'C++23 has `std::ranges::to`.' },
      },
    },
    lazy: {
      code: 'for (int n : std::views::iota(1) | std::views::take(3)) {\n    std::cout << n << "\\n";\n}',
      rows: {
        endless: { code: 'std::views::iota(1)', look: 'iota' },
        usual: { code: 'xs | std::views::filter(…)', look: '| views', means: 'lazy' },
        first: { code: 'std::ranges::find_if(xs, big)', look: 'find_if', note: 'If none fits: the end iterator.' },
        take: { code: 'std::views::take(3)', look: 'views::take' },
      },
    },
    gen: {
      code: 'auto next = [a = 0L, b = 1L]() mutable {\n    long now = a;\n    a = b;\n    b += now;\n    return now;\n};',
      rows: {
        write: { code: '[a = 0L, b = 1L]() mutable { … }', look: 'lambda', note: 'C++23 adds real ones: `std::generator` with `co_yield`.' },
        hand: { code: 'return now;', look: 'return now' },
        keep: { code: '[a = 0L, b = 1L]', look: '[ ]', means: 'by hand' },
        end: { code: 'return 0;', look: 'your own sign', means: 'your own', note: 'Choose a value that means “over”, or return a `std::optional`.' },
      },
    },
  },
  labs: {
    'by-hand': {
      code: main(['vector'], prog`
    std::vector<int> xs = {10, 20, 30};
    auto it = xs.begin();
    int asked = 0;
    while (true) {
        asked++;
        if (it == xs.end()) break;       // anything left?
        std::cout << *it << "\n";
        ++it;
    }
    std::cout << "asked " << asked << "\n";
`),
      out: '10\n20\n30\nasked 4\n',
    },
    ranked: {
      code: main(['algorithm', 'string', 'utility', 'vector'], prog`
    std::vector<std::string> names = {"ravi", "asha", "meena"};
    std::vector<int> marks = {78, 91, 85};
    std::vector<std::pair<int, std::string>> rows;
    for (std::size_t i = 0; i < names.size(); i++) {
        rows.push_back({marks[i], names[i]});
    }
    std::ranges::sort(rows, std::greater{});     // largest mark first
    int place = 1;
    for (const auto &[mark, name] : rows) {
        std::cout << place++ << ". " << name << " " << mark << "\n";
    }
`),
      out: '1. asha 91\n2. meena 85\n3. ravi 78\n',
    },
    'odd-squares': {
      code: main(['ranges', 'vector'], prog`
    std::vector<int> xs = {1, 2, 3, 4, 5};
    auto squares = xs
        | std::views::filter([](int x) { return x % 2 == 1; })
        | std::views::transform([](int x) { return x * x; });
    int total = 0;
    for (int s : squares) {
        std::cout << s << "\n";
        total += s;
    }
    std::cout << "total " << total << "\n";
`),
      out: '1\n9\n25\ntotal 35\n',
    },
    'first-over': {
      code: main(['ranges'], prog`
    int looked = 0;
    auto squares = std::views::iota(1)
        | std::views::filter([&](int n) { looked++; return n % 2 == 1; })
        | std::views::transform([](int n) { return n * n; });
    for (int s : squares) {
        if (s > 50) {
            std::cout << s << "\n";
            break;
        }
    }
    std::cout << "looked at " << looked << "\n";
`),
      out: '81\nlooked at 9\n',
    },
    fib: {
      code: main([], prog`
    auto next = fib();
    for (int i = 0; i < 10; i++) {
        std::cout << (i ? " " : "") << next();
    }
    auto again = fib();                  // a new one, from the start
    long x;
    do {
        x = again();
    } while (x <= 1000);
    std::cout << "\nabove 1000: " << x << "\n";
`, FIB),
      out: '0 1 1 2 3 5 8 13 21 34\nabove 1000: 1597\n',
      ask: { q: 'There is always one more number. What does the program do?' },
    },
  },
  breaks: {
    'while-walking': {
      code: main(['vector'], prog`
    std::vector<int> xs = {1, 2, 4, 5};
    for (std::size_t i = 0; i < xs.size(); i++) {
        if (xs[i] % 2 == 0) xs.erase(xs.begin() + i);
    }
    for (int x : xs) std::cout << x << "\n";
`),
      line: [7, 6],
      kind: 'wrong',
      shows: '1\n4\n5\n',
      why: 'When 2 leaves, 4 moves into its place. Then `i++` goes on to the next place, so nobody looks at the 4.',
      fix: main(['vector'], prog`
    std::vector<int> xs = {1, 2, 4, 5};
    std::erase_if(xs, [](int x) { return x % 2 == 0; });
    for (int x : xs) std::cout << x << "\n";
`),
      out: '1\n5\n',
    },
    'lost-pair': {
      code: main(['algorithm', 'string', 'vector'], prog`
    std::vector<std::string> names = {"ravi", "asha"};
    std::vector<int> marks = {78, 91};
    std::ranges::sort(marks, std::greater{});
    std::cout << names[0] << " " << marks[0] << "\n";
`),
      line: 9,
      kind: 'wrong',
      shows: 'ravi 91\n',
      why: 'Only the marks moved. The names stayed, so ravi now stands beside a mark that belongs to asha.',
      fix: main(['algorithm', 'string', 'utility', 'vector'], prog`
    std::vector<std::pair<int, std::string>> rows = {{78, "ravi"}, {91, "asha"}};
    std::ranges::sort(rows, std::greater{});
    std::cout << rows[0].second << " " << rows[0].first << "\n";
`),
      out: 'asha 91\n',
    },
    'wrong-order': {
      code: main(['ranges'], prog`
    auto line = std::views::iota(1, 6)
        | std::views::transform([](int x) { return x * 2; })
        | std::views::filter([](int x) { return x % 2 == 1; });
    int total = 0;
    for (int x : line) total += x;
    std::cout << total << "\n";
`),
      line: [7, 6],
      kind: 'wrong',
      shows: '0\n',
      why: 'After doubling, every number is even. The filter asks its question too late.',
      fix: main(['ranges'], prog`
    auto line = std::views::iota(1, 6)
        | std::views::filter([](int x) { return x % 2 == 1; })
        | std::views::transform([](int x) { return x * 2; });
    int total = 0;
    for (int x : line) total += x;
    std::cout << total << "\n";
`),
      out: '18\n',
    },
    'never-runs': {
      code: main(['ranges', 'vector'], prog`
    std::vector<int> xs = {1, 2, 3};
    auto shown = xs | std::views::transform([](int x) {
        std::cout << x << "\n";
        return x;
    });
    std::cout << "done\n";
`),
      line: 7,
      kind: 'wrong',
      shows: 'done\n',
      why: 'A view is lazy: it only makes something that could print. Nobody walks over `shown`, so it never does.',
      fix: main(['vector'], prog`
    std::vector<int> xs = {1, 2, 3};
    for (int x : xs) std::cout << x << "\n";
    std::cout << "done\n";
`),
      out: '1\n2\n3\ndone\n',
    },
    'ask-twice': {
      code: main([], '    std::cout << fib()() << "\\n";\n    std::cout << fib()() << "\\n";\n', FIB),
      line: [14, 13],
      kind: 'wrong',
      shows: '0\n0\n',
      why: 'Each `fib()` starts a new sequence at the beginning. Start one, keep it in a variable, and ask that one twice.',
      fix: main([], '    auto next = fib();\n    std::cout << next() << "\\n";\n    std::cout << next() << "\\n";\n', FIB),
      out: '0\n1\n',
    },
  },
  arrange: {
    'skip-first': {
      before: open(['vector'], '    std::vector<int> xs = {99, 5, 8};\n    auto it = xs.begin();\n'),
      lines: ['    ++it;', '    while (it != {{xs.end()|xs.end() - 1}}) {', '        std::cout << *it << "\\n";', '        ++it;'],
      after: '    }\n}',
      out: '5\n8\n',
    },
    bill: {
      before: open(['vector'], '    std::vector<int> prices = {2, 5};\n    std::vector<int> amounts = {3, 4};\n'),
      lines: ['    int total = 0;', '    for (std::size_t i = 0; i < prices.size(); i++) {', '        total += prices[i] * amounts[{{i|0}}];'],
      after: '    }\n    std::cout << total << "\\n";\n}',
      out: '26\n',
    },
    letters: {
      before: open(['string', 'vector'], '    std::vector<std::string> words = {"go", "rust", "c", "java"};\n'),
      lines: ['    std::size_t total = 0;', '    for (const std::string &w : words) {', '        if (w.size() {{> 2|< 2}}) {', '            total += {{w.size()|1}};'],
      after: '        }\n    }\n    std::cout << total << "\\n";\n}',
      out: '8\n',
    },
    sevens: {
      before: `${open(['ranges'])}    auto line = std::views::iota(1)`,
      lines: ['        | std::views::filter([](int n) { return n % 7 == 0; })', '        | std::views::take({{3|21}});', '    for (int n : line) {', '        std::cout << n << "\\n";'],
      after: '    }\n}',
      out: '7\n14\n21\n',
    },
    down: {
      before: '#include <iostream>\n\nauto down(int start) {\n    return [n = start]() mutable {',
      lines: ['        int now = n;', '        n = now {{- 1|- 2}};', '        return now;'],
      after: '    };\n}\n\nint main() {\n    auto next = down(3);\n    for (int i = 0; i < 3; i++) std::cout << next() << "\\n";\n}',
      out: '3\n2\n1\n',
    },
  },
  makes: {
    groups: { idiom: '`*it++` means: take this one and move on. You will see it in old and new code.', starter: main(['vector'], `${NUMS}    auto it = xs.begin();\n\n    // your code here: *it++ is the next number\n    std::cout << *it << "\\n";\n`) },
    winners: { idiom: '`std::ranges::stable_sort(rows, std::greater{}, &row::mark)` sorts by one field of a struct.', starter: main(['algorithm', 'string', 'vector'], '    int n;\n    std::cin >> n;\n    std::vector<std::string> names(n);\n    std::vector<int> marks(n);\n    for (auto &name : names) std::cin >> name;\n    for (int &mark : marks) std::cin >> mark;\n\n    // your code here: std::ranges::stable_sort keeps equal ones in order\n    std::cout << names[0] << "\\n";\n') },
    sale: { idiom: 'For two results from one walk, a plain loop beats a view.', starter: main(['vector'], `${NUMS}\n    // your code here\n    std::cout << xs.size() << "\\n";\n`) },
    mirror: { idiom: '`std::views::iota` without an end never stops by itself. `take` makes it safe.', starter: main(['string'], '    int n, k;\n    std::cin >> n >> k;\n\n    // your code here: std::string(s.rbegin(), s.rend()) turns a text round\n    std::cout << n << "\\n";\n') },
    turns: { idiom: 'C++23 has `std::generator` with `co_yield`. Until your compiler knows it, a lambda will do.', starter: main([], '    int a, b;\n    std::cin >> a >> b;\n    auto first = steps(a);\n\n    // your code here\n    std::cout << first() << "\\n";\n', '// Each call hands out one number. 0 can mean: it is over.\nauto steps(int start) {\n    return [x = start]() mutable {\n        return x;\n    };\n}\n\n') },
  },
  questions: {
    'it-pro-used': { code: 'std::vector xs = {1, 2, 3};\nauto it = xs.begin();\nauto end = xs.end();\nint a = 0, b = 0;\nwhile (it != end) a += *it++;\nwhile (it != end) b += *it++;\nstd::cout << a << " " << b;' },
    'it-pro-over': { options: ['*it is 0', 'it == xs.end()', 'it is a null pointer'], answer: 1, miss: ['At the end there is no item to read.', '', 'It is a real place, one past the last item.'], explain: 'end() is one past the last item. Never read from it.' },
    'it-com-read': { code: 'using namespace std::views;\nauto odd = [](int x) {\n    return x % 2 == 1;\n};\nauto xs = iota(0, 5);\nfor (int x : xs | filter(odd)) {\n    std::cout << x * 10 << " ";\n}', explain: 'iota(0, 5) is 0 to 4. 1 and 3 are odd, and ten times that is 10 and 30.' },
    'it-pip-first': { code: 'using namespace std::views;\nauto odd = [](int x) {\n    return x % 2 == 1;\n};\nauto xs = iota(1, 5);\nfor (int x : xs | filter(odd)) {\n    std::cout << x * x << "\\n";\n}', explain: 'A view is lazy: it takes one number all the way before it takes the next.' },
    'it-pip-asks': { code: 'using namespace std::views;\nauto show = [](int x) {\n    std::cout << x << "\\n";\n    return x;\n};\nauto a = iota(1, 4);\nauto line = a | transform(show);', explain: 'A view runs only when someone walks over it, with a for loop for example.' },
    'it-gen-call': { code: 'auto x = [] {\n    std::cout << "hi\\n";\n    return 1;\n};', explain: 'x holds the function, and nobody has called it. `x()` would print hi.' },
    'it-gen-take': { code: 'using namespace std::views;\nauto all = iota(1);\nfor (int x : all | take(3)) {\n    std::cout << x << " ";\n}' },
  },
}
export default pack
