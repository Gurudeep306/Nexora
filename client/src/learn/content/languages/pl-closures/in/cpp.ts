import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-fn-value': prog`
int add_step(int n) {
    return n + {=step};
}
int twice(int (*f)(int), int x) { // @call
    int once = f(x);             // @run1
    return f(once);              // @run2
}
// in main
int y = twice(add_step, x);      // @start
std::cout << y;                  // @done`,
    'pl-fn-lambda': prog`
// in count_if
for (int x : xs)
    if (test(x)) count++;        // @test

// in main
int odd = count_if(xs,           // @start
    [](int k) { return k % 2; });
std::cout << odd;                // @done`,
    'pl-fn-closure': prog`
auto make_counter(int count) {   // @make
    return [count]() mutable {   // @back
        return ++count;
    };
}
// in main
auto a = make_counter({=start});
std::cout << a() << "\n";        // @call1
std::cout << a() << "\n";        // @call2
auto b = make_counter({=start}); // @second
std::cout << b() << "\n";        // @call3,done`,
    'pl-fn-binding': prog`
int n = {=n};                    // @start
auto show = [n]() {              // @make
    return n;                    // @call
};
n = {=m};                        // @change
std::cout << show();             // @done`,
    'pl-fn-pipeline': prog`
auto squares = xs                // @start
    | views::filter(even)   // @filter
    | views::transform(square); // @map
int total = 0;
for (int x : squares) total += x; // @reduce
std::cout << total;              // @done`,
  },
  syntax: {
    values: [
      'int twice(',
      ['int (*f)(int)', 'a function that takes and gives an int'],
      ', int x) {\n    return ',
      ['f(f(x))', 'brackets: now it is called'],
      ';\n}\n\ntwice(',
      ['add_three', 'no brackets: the function itself'],
      ', 4);',
    ],
    lambdas: [
      ['[]', 'a lambda starts here; nothing carried along'],
      ['(int k)', 'what it gets'],
      ' { return ',
      ['k % 2 != 0', 'what it hands back'],
      '; }',
    ],
    capture: [
      'auto make_counter() {\n    return ',
      ['[count = 0]', 'the backpack, and what is in it'],
      '() ',
      ['mutable', 'what it carries may change'],
      ' {\n        return ',
      ['++count', 'the count in the backpack'],
      ';\n    };\n}',
    ],
    binding: [
      'auto a = ',
      ['[n]', 'carries a copy, made now'],
      '() { return n; };\nauto b = ',
      ['[&n]', 'uses n itself, as it is later'],
      '() { return n; };',
    ],
    higher: [
      'auto squares = xs\n    | std::views::',
      ['filter(even)', 'keeps those that get a yes'],
      '\n    | std::views::',
      ['transform(square)', 'puts each one through the function'],
      ';',
    ],
  },
  bridge: {
    values: {
      code: prog`
int twice(int (*f)(int), int x) {
    return f(f(x));
}

twice(add_three, 4);`,
      rows: {
        type: { code: 'int (*f)(int)', look: 'int (*f)(int)', note: 'std::function<int(int)> also takes functions that carry something.' },
        hand: { code: 'twice(add_three, 4)', look: 'add_three' },
        run: { code: 'f(x)', look: 'f(x)' },
      },
    },
    lambdas: {
      code: prog`
count_if(xs, [](int k) {
    return k % 2 != 0;
});`,
      rows: {
        short: { code: '[](int k) { return k % 2 != 0; }', look: '[](…) { return … }' },
        long: { code: '[](int k) { …; return r; }', look: '[](…) { … }' },
      },
    },
    capture: {
      code: prog`
auto make_counter() {
    return [count = 0]() mutable {
        return ++count;
    };
}`,
      rows: {
        carry: { code: '[count = 0]', look: '[count]', note: 'Only what stands in the brackets.' },
        change: { code: '() mutable { ++count; }', look: 'mutable' },
      },
    },
    binding: {
      code: prog`
auto show = [n]() { return n; };
n = 20;
std::cout << show();`,
      rows: {
        what: { code: '[n]() { return n; }', look: '[n]', means: 'copies', note: 'The number from before.' },
        other: { code: '[&n]() { return n; }', look: '[&n]', note: 'n must still exist when it is called.' },
      },
    },
    higher: {
      code: prog`
auto squares = xs
    | std::views::filter(even)
    | std::views::transform(square);
int total = 0;
for (int x : squares) total += x;`,
      rows: {
        keep: { code: 'std::views::filter(even)', look: 'views::filter' },
        turn: { code: 'std::views::transform(square)', look: 'views::transform', note: 'Here map is the name of a container.' },
        fold: { code: 'std::accumulate(b, e, 0)', look: 'std::accumulate' },
      },
    },
  },
  labs: {
    values: {
      code: prog`
#include <iostream>
#include <vector>

int doubled(int n) { return n * 2; }
int squared(int n) { return n * n; }

int main() {
    std::vector<int (*)(int)> todo = {doubled, squared};
    for (auto f : todo) {
        std::cout << f(5) << "\n";
    }
}
`,
      out: '10\n25\n',
    },
    lambdas: {
      code: prog`
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> words = {"pear", "fig", "banana"};
    std::sort(words.begin(), words.end(),
              [](const std::string& a, const std::string& b) { return a.size() < b.size(); });
    std::cout << words[0] << " " << words[1] << " " << words[2] << "\n";
}
`,
      out: 'fig pear banana\n',
    },
    capture: {
      code: prog`
#include <iostream>

auto make_counter() {
    return [count = 0]() mutable { return ++count; };
}

int main() {
    auto a = make_counter();
    auto b = make_counter();
    std::cout << a() << "\n";
    std::cout << a() << "\n";
    std::cout << b() << "\n";
}
`,
      out: '1\n2\n1\n',
    },
    binding: {
      code: prog`
#include <functional>
#include <iostream>
#include <vector>

int main() {
    std::vector<std::function<int()>> shows;
    for (int k = 0; k < 3; k++) {
        shows.push_back([k]() { return k; });
    }
    for (auto& show : shows) {
        std::cout << show() << "\n";
    }
}
`,
      out: '0\n1\n2\n',
    },
    higher: {
      code: prog`
#include <iostream>
#include <ranges>
#include <vector>

int main() {
    std::vector<int> xs = {1, 2, 3, 4};
    auto squares = xs
        | std::views::filter([](int x) { return x % 2 == 0; })
        | std::views::transform([](int x) { return x * x; });
    int total = 0;
    for (int x : squares) total += x;
    std::cout << total << "\n";
}
`,
      out: '20\n',
    },
  },
  breaks: {
    values: {
      code: prog`
#include <functional>
#include <iostream>

int add_three(int n) { return n + 3; }

int twice(std::function<int(int)> f, int x) { return f(f(x)); }

int main() {
    std::cout << twice(add_three(4), 4) << "\n";
}
`,
      kind: 'compile',
      line: 9,
      shows: 'error: could not convert ‘add_three(4)’ from ‘int’ to ‘std::function<int(int)>’',
      match: 'could not convert',
      why: 'The brackets call the function on the spot. What goes over is the number 7, and a number cannot be called.',
      fix: prog`
#include <functional>
#include <iostream>

int add_three(int n) { return n + 3; }

int twice(std::function<int(int)> f, int x) { return f(f(x)); }

int main() {
    std::cout << twice(add_three, 4) << "\n";
}
`,
      out: '10\n',
    },
    lambdas: {
      code: prog`
#include <iostream>

int main() {
    auto twice = [](int k) { k * 2; };
    int y = twice(4);
    std::cout << y << "\n";
}
`,
      kind: 'compile',
      line: 4,
      shows: 'error: void value not ignored as it ought to be',
      match: 'void value not ignored',
      why: 'Inside braces a value is only handed back with return.',
      fix: prog`
#include <iostream>

int main() {
    auto twice = [](int k) { return k * 2; };
    int y = twice(4);
    std::cout << y << "\n";
}
`,
      out: '8\n',
    },
    capture: {
      code: prog`
#include <iostream>

auto make_counter() {
    return [count = 0]() { return ++count; };
}

int main() {
    auto a = make_counter();
    std::cout << a() << "\n";
    std::cout << a() << "\n";
}
`,
      kind: 'compile',
      line: 4,
      shows: 'error: increment of read-only variable \'count\'',
      match: 'increment of read-only variable',
      why: 'What a lambda copied is read-only, unless you write mutable.',
      fix: prog`
#include <iostream>

auto make_counter() {
    return [count = 0]() mutable { return ++count; };
}

int main() {
    auto a = make_counter();
    std::cout << a() << "\n";
    std::cout << a() << "\n";
}
`,
      out: '1\n2\n',
    },
    binding: {
      code: prog`
#include <functional>
#include <iostream>
#include <vector>

int main() {
    std::vector<std::function<int()>> shows;
    int k;
    for (k = 0; k < 3; k++) {
        shows.push_back([&k]() { return k; });
    }
    for (auto& show : shows) {
        std::cout << show() << "\n";
    }
}
`,
      kind: 'wrong',
      line: 9,
      shows: '3\n3\n3\n',
      why: 'All three use the one k outside, and at the end it is 3. [k] copies the number of this round.',
      fix: prog`
#include <functional>
#include <iostream>
#include <vector>

int main() {
    std::vector<std::function<int()>> shows;
    int k;
    for (k = 0; k < 3; k++) {
        shows.push_back([k]() { return k; });
    }
    for (auto& show : shows) {
        std::cout << show() << "\n";
    }
}
`,
      out: '0\n1\n2\n',
    },
    higher: {
      code: prog`
#include <iostream>
#include <numeric>
#include <vector>

int main() {
    std::vector<double> prices = {1.5, 2.5};
    std::cout << std::accumulate(prices.begin(), prices.end(), 0) << "\n";
}
`,
      kind: 'wrong',
      line: 7,
      shows: '3\n',
      why: 'The start value 0 is an int, so every sum is cut to a whole number. Start with 0.0.',
      fix: prog`
#include <iostream>
#include <numeric>
#include <vector>

int main() {
    std::vector<double> prices = {1.5, 2.5};
    std::cout << std::accumulate(prices.begin(), prices.end(), 0.0) << "\n";
}
`,
      out: '4\n',
    },
  },
  arrange: {
    adder: {
      before: prog`
#include <iostream>
`,
      lines: [
        'auto make_adder(int n) {',
        '    return [{{n|x|}}](int x) { return x + n; };',
        '}',
        'int main() {',
        '    auto add5 = make_adder(5);',
        '    std::cout << add5(10) << "\\n";',
        '}',
      ],
      out: '15\n',
      free: [[3, 4]],
    },
    pipe: {
      before: prog`
#include <iostream>
#include <ranges>
#include <vector>

int main() {
    std::vector<int> xs = {1, 2, 3, 4};
`,
      lines: ['    auto out = xs', '        | std::views::filter([](int x) { return {{x % 2 != 0|x % 2 == 0|x > 2}}; })', '        | std::views::transform([](int x) { return x * 10; });', '    for (int x : out) std::cout << x << "\\n";'],
      after: '}',
      out: '10\n30\n',
    },
  },
  makes: {
    times: {
      starter: prog`
#include <iostream>

int add_three(int n) { return n + 3; }

int apply_times(int (*f)(int), int n, int x) {
    if (n > 0) x = f(x);
    return x;
}

int main() {
    int n, x;
    std::cin >> n >> x;
    std::cout << apply_times(add_three, n, x) << "\n";
}
`,
      idiom: 'The library writes it as a template: `template <class F>` accepts any function, also a lambda.',
    },
    big: {
      starter: prog`
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> xs;
    int x;
    while (std::cin >> x) xs.push_back(x);
    std::cout << std::count_if(xs.begin(), xs.end(), [](int k) { return k > 0; }) << "\n";
}
`,
      idiom: '`std::count_if` is the library\'s own loop. Look for one in `<algorithm>` before you write yours.',
    },
    running: {
      starter: prog`
#include <iostream>

auto make_total() {
    return [sum = 0](int x) mutable { return sum + x; };
}

int main() {
    auto add = make_total();
    int x;
    while (std::cin >> x) std::cout << add(x) << "\n";
}
`,
      idiom: '`[sum = 0]` makes the variable right in the brackets. The library has `std::partial_sum`, too.',
    },
    table: {
      starter: prog`
#include <functional>
#include <iostream>
#include <vector>

int main() {
    int x, k;
    std::cin >> x;
    std::vector<std::function<int(int)>> all;
    for (k = 1; k <= 3; k++) all.push_back([&k](int n) { return n * k; });
    for (auto& times : all) std::cout << times(x) << "\n";
}
`,
      idiom: 'Name what you copy: `[k]` is safer than `[=]`, which takes whatever is used.',
    },
    evens: {
      starter: prog`
#include <iostream>
#include <ranges>
#include <vector>

int main() {
    std::vector<int> xs;
    int x;
    while (std::cin >> x) xs.push_back(x);
    auto squares = xs
        | std::views::transform([](int n) { return n * n; });
    int total = 0;
    for (int n : squares) total += n;
    std::cout << total << "\n";
}
`,
      idiom: '`std::views` does nothing until the loop asks. No list is built in between.',
    },
  },
  questions: {
    'cl-val-out': { code: prog`
int doubled(int n) {
    return n * 2;
}

int apply(
    int (*f)(int), int x
) {
    return f(x) + 1;
}

std::cout << apply(doubled, 6);` },
    'cl-cap-out': { code: prog`
auto make_adder(int n) {
    return [n](int x) {
        return x + n;
    };
}

auto a = make_adder(7);
auto b = make_adder(1);
std::cout << a(10) + b(10);` },
    'cl-lam-js': { answer: 1, explain: 'A lambda in C++ always has braces, so it needs return.' },
    'cl-bind-js': { answer: 0, explain: '[n] copied the number when the lambda was made. [&n] would give 7.' },
    'cl-hof-lazy': { answer: 0, explain: 'A view works only when somebody walks through it.' },
    'cl-val-type': { options: ['`int apply(int f, int x)`', '`int apply(int (*f)(int), int x)`', '`int apply(f(int), int x)`'], answer: 1, miss: ['Then f is a number, and a number cannot be called.', '', 'f needs a type for what it gives back.'], explain: 'Read it from the name outwards: f is a pointer to a function that takes an int and gives an int.' },
    'cl-lam-syntax': { options: ['`[](int k) { k * 2; }`', '`(int k) { return k * 2; }`', '`[](int k) { return k * 2; }`'], answer: 2, miss: ['It works the number out and throws it away. return is missing.', 'Without [] in front it is not a lambda.', ''], explain: '[] starts the lambda, and return hands the value back.' },
    'cl-lam-fill': { code: prog`
count_if(xs, [](int k) {
    return k > 4;
});` },
    'cl-cap-nonlocal': { code: prog`
auto make_counter() {
    return []() {
        int count = 0;
        return ++count;
    };
}` },
    'cl-cap-java': { explain: '[count = 0] put it into the lambda itself. Whoever holds the lambda holds the count.' },
    'cl-bind-py': { explain: '[k] copies the number of that round.', code: prog`
std::vector<
    std::function<int()>> fs;
for (int k = 0; k < 4; k++) {
    fs.push_back([k]() {
        return k;
    });
}
std::cout << fs[0]() << " "
    << fs[3]();` },
    'cl-bind-cpp': { accept: ['10 20'], explain: '[n] copied the 10. [&n] uses the variable itself, and it is 20 by then.', code: prog`
int n = 10;
auto a = [n]() { return n; };
auto b = [&n]() { return n; };
n = 20;
std::cout << a() << " " << b();` },
  },
}
export default pack
