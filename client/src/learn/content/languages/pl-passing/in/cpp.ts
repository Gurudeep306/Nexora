import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-pass-copy': prog`
int grow(int n) {
    n += {=add};                 // @change
    return n;                    // @give
}
int x = {=x};                    // @start
grow(x);                         // @call1,ret1
x = grow(x);                     // @call2,ret2
std::cout << x;                  // @done`,
    'pl-pass-swap': prog`
void swap(int& p, int& q) {      // @call
    int old = p;                 // @keep
    p = q;                       // @first
    q = old;                     // @second
}
swap(a, b);                      // @start
std::cout << a << " " << b;      // @done`,
    'pl-pass-share': prog`
void lost(std::vector<int> xs) { // @call
    xs[0] = 9;                   // @put
}
void kept(std::vector<int>& xs) { // @call2
    xs[0] = 9;                   // @put2
}
lost(nums);                      // @start,ret
kept(nums);                      // @call2
std::cout << nums[0];            // @done`,
    'pl-pass-lend': prog`
int total(                       // @call
    const std::vector<int>& xs) {
    int sum = 0;
    for (int x : xs) sum += x;   // @add
    // xs[0] = 0;  refused       // @write
    return sum;                  // @give
}
std::cout << total(nums);        // @start,done`,
    'pl-pass-string': prog`
void shout(std::string s) {      // @call
    s += "!";                    // @add
}
shout(word);                     // @start
std::cout << word;               // @done`,
  },
  syntax: {
    values: [
      ['x', 'the caller\'s box: gets the new value'],
      ' = ',
      ['grow', 'works on its own copy'],
      '(',
      ['x', 'read here, and copied in'],
      ');',
    ],
    references: [
      'void swap(int',
      ['&', 'not a copy: the caller\'s own int'],
      ' p, int& q);\n\nint old = ',
      ['p', 'used like any variable'],
      ';\nswap(',
      ['a, b', 'the call looks like any other'],
      ');',
    ],
    sharing: [
      'void lost(std::vector<int> ',
      ['xs', 'no &: a full copy'],
      ');\nvoid kept(std::vector<int>',
      ['&', 'with &: the caller\'s own vector'],
      ' xs);',
    ],
    readonly: [
      'int total(',
      ['const', 'may not be changed here'],
      ' std::vector<int>',
      ['&', 'and not copied either'],
      ' xs)',
    ],
    strings: [
      'std::string shout(std::string ',
      ['s', 'a copy of the text'],
      ') {\n    ',
      ['s += "!";', 'makes the copy longer'],
      '\n    ',
      ['return s;', 'hands the new text back'],
      '\n}',
    ],
  },
  bridge: {
    values: {
      code: prog`
int grow(int n) {
    n += 10;
    return n;
}

x = grow(x);`,
      rows: {
        call: { code: 'grow(x)', look: 'grow(x)', note: 'x is copied, unless the parameter says &.' },
        change: { code: 'n += 10', look: 'n += 10' },
        back: { code: 'x = grow(x)', look: 'x = grow(x)' },
      },
    },
    references: {
      code: prog`
void swap(int& p, int& q) {
    int old = p;
    p = q;
    q = old;
}

swap(a, b);`,
      rows: {
        takes: { code: 'int& p', look: 'int& p' },
        call: { code: 'swap(a, b)', look: 'swap(a, b)', note: 'Nothing in the call shows that a and b will change.' },
        touch: { code: 'p = …', look: 'p' },
      },
    },
    sharing: {
      code: prog`
void change(std::vector<int> xs) {
    xs[0] = 9;
}

change(nums);`,
      rows: {
        what: { code: 'change(nums)', look: 'change(nums)', means: 'copies', note: 'Every item is copied. With & none is.' },
        item: { code: 'xs[0] = 9', look: 'xs[0] = 9', means: 'lost', note: 'It goes into the copy. The caller sees nothing.' },
        copy: { code: 'auto own = nums;', look: 'plain =' },
      },
    },
    readonly: {
      code: prog`
int total(const std::vector<int>& xs) {
    int sum = 0;
    for (int x : xs) {
        sum += x;
    }
    return sum;
}`,
      rows: {
        promise: { code: 'const std::vector<int>& xs', look: 'const reference' },
        fixed: { code: 'const std::vector<int> nums', look: 'const vector' },
      },
    },
    strings: {
      code: prog`
std::string shout(std::string s) {
    s += "!";
    return s;
}

word = shout(word);`,
      rows: {
        inplace: { code: "s[0] = 'H';", look: "s[0] = 'H'", note: 'The caller sees it only through a std::string&.' },
        join: { code: 's += "!";', look: 's += "!"' },
      },
    },
  },
  labs: {
    values: {
      code: prog`
#include <iostream>

int grow(int n) {
    n += 10;
    return n;
}

int main() {
    int x = 5;
    grow(x);
    std::cout << x << "\n";
    x = grow(x);
    std::cout << x << "\n";
}
`,
      out: '5\n15\n',
    },
    references: {
      code: prog`
#include <iostream>

void add_to(int& total, int n) {
    total += n;
}

int main() {
    int total = 5;
    add_to(total, 3);
    add_to(total, 4);
    std::cout << total << "\n";
}
`,
      out: '12\n',
    },
    sharing: {
      code: prog`
#include <iostream>
#include <vector>

void change(std::vector<int>& xs) {
    xs[0] = 9;
    xs = {0};                    // xs is nums, so nums is replaced
}

int main() {
    std::vector<int> nums = {1, 2, 3};
    change(nums);
    for (int x : nums) std::cout << x << " ";
    std::cout << "\n";
}
`,
      out: '0 \n',
      ask: { q: 'With &, change writes 9 into the first place, then assigns a new list to xs. What does the caller print?', answer: 2, why: 'A reference is another name for nums itself. Assigning to xs replaces the caller\'s whole vector.' },
    },
    readonly: {
      code: prog`
#include <algorithm>
#include <iostream>
#include <vector>

int smallest(std::vector<int> own) {   // no &: a copy to sort
    std::sort(own.begin(), own.end());
    return own[0];
}

int main() {
    std::vector<int> nums = {3, 1, 2};
    std::cout << "smallest " << smallest(nums) << "\n";
    std::cout << nums[0] << " " << nums[1] << " " << nums[2] << "\n";
}
`,
      out: 'smallest 1\n3 1 2\n',
    },
    strings: {
      code: prog`
#include <iostream>
#include <string>

void shout(std::string s) {
    s += "!";
    std::cout << s << "\n";
}

int main() {
    std::string word = "hi";
    shout(word);
    std::cout << word << "\n";
}
`,
      out: 'hi!\nhi\n',
      ask: { why: 'shout worked on a copy of the string. The caller still has the old one.' },
    },
  },
  breaks: {
    values: {
      code: prog`
#include <iostream>

void half_off(int price) {
    price = price / 2;
    std::cout << "sale: " << price << "\n";
}

int main() {
    int price = 80;
    half_off(price);
    std::cout << "to pay: " << price << "\n";
}
`,
      kind: 'wrong',
      line: [4, 10],
      shows: 'sale: 40\nto pay: 80\n',
      why: 'half_off changed its own price. The two only share a name.',
      fix: prog`
#include <iostream>

int half_off(int price) {
    return price / 2;
}

int main() {
    int price = 80;
    price = half_off(price);
    std::cout << "to pay: " << price << "\n";
}
`,
      out: 'to pay: 40\n',
    },
    references: {
      code: prog`
#include <iostream>

void swap_them(int a, int b) {
    int old = a;
    a = b;
    b = old;
    std::cout << "inside: " << a << " " << b << "\n";
}

int main() {
    int a = 1, b = 2;
    swap_them(a, b);
    std::cout << "outside: " << a << " " << b << "\n";
}
`,
      kind: 'wrong',
      line: [3, 12],
      shows: 'inside: 2 1\noutside: 1 2\n',
      why: 'Without & the function got two copies and swapped those.',
      fix: prog`
#include <iostream>

void swap_them(int& a, int& b) {
    int old = a;
    a = b;
    b = old;
}

int main() {
    int a = 1, b = 2;
    swap_them(a, b);
    std::cout << "outside: " << a << " " << b << "\n";
}
`,
      out: 'outside: 2 1\n',
    },
    guest: {
      code: prog`
#include <iostream>
#include <vector>

void add_guest(std::vector<int> guests) {
    guests.push_back(4);
}

int main() {
    std::vector<int> guests = {1, 2, 3};
    add_guest(guests);
    std::cout << guests.size() << "\n";
}
`,
      kind: 'wrong',
      line: 4,
      shows: '3\n',
      why: 'The fourth guest went into a copy, which is gone. The missing & is easy to overlook.',
      fix: prog`
#include <iostream>
#include <vector>

void add_guest(std::vector<int>& guests) {
    guests.push_back(4);
}

int main() {
    std::vector<int> guests = {1, 2, 3};
    add_guest(guests);
    std::cout << guests.size() << "\n";
}
`,
      out: '4\n',
    },
    readonly: {
      code: prog`
#include <iostream>
#include <vector>

int first(const std::vector<int>& xs) {
    xs[0] = 0;
    return xs[0];
}

int main() {
    std::vector<int> nums = {3, 1, 2};
    std::cout << first(nums) << "\n";
}
`,
      kind: 'compile',
      line: 5,
      shows: 'error: assignment of read-only location',
      match: 'assignment of read-only location',
      why: 'const promises the caller that nothing is written. The compiler holds you to it.',
      fix: prog`
#include <iostream>
#include <vector>

int first(const std::vector<int>& xs) {
    return xs[0];
}

int main() {
    std::vector<int> nums = {3, 1, 2};
    std::cout << first(nums) << "\n";
}
`,
      out: '3\n',
    },
    sign: {
      code: prog`
#include <iostream>
#include <string>

void sign(std::string letter) {
    letter += ", Asha";
}

int main() {
    std::string letter = "Bye";
    sign(letter);
    std::cout << letter << "\n";
}
`,
      kind: 'wrong',
      line: 4,
      shows: 'Bye\n',
      why: 'sign wrote its name on a copy of the letter.',
      fix: prog`
#include <iostream>
#include <string>

void sign(std::string& letter) {
    letter += ", Asha";
}

int main() {
    std::string letter = "Bye";
    sign(letter);
    std::cout << letter << "\n";
}
`,
      out: 'Bye, Asha\n',
    },
  },
  arrange: {
    twice: {
      before: prog`
#include <iostream>
#include <string>
`,
      lines: [
        'std::string shout(std::string s) {',
        '    return {{s + "!"|s|"!"}};',
        '}',
        'int main() {',
        '    std::string word = "hi";',
        '    word = shout(word);',
        '    word = shout(word);',
        '    std::cout << word << "\\n";',
        '}',
      ],
      // A word declared above main also works.
      free: [[3, 4]],
      out: 'hi!!\n',
    },
    swap: {
      before: prog`
#include <iostream>
`,
      lines: [
        'void swap_them({{int& p, int& q|int p, int q}}) {',
        '    int old = p;',
        '    p = q;',
        '    q = old;',
        '}',
      ],
      after: prog`
int main() {
    int a = 1, b = 2;
    swap_them(a, b);
    std::cout << a << " " << b << "\n";
}
`,
      out: '2 1\n',
    },
  },
  makes: {
    thrice: {
      starter: prog`
#include <iostream>

int grow(int n) {
    return n + 10;
}

int main() {
    int x;
    std::cin >> x;
    grow(x);
    grow(x);
    grow(x);
    std::cout << x << "\n";
}
`,
      idiom: 'Write `[[nodiscard]] int grow(int n)` and the compiler warns when nobody takes the result.',
    },
    swap: {
      starter: prog`
#include <iostream>

void swap_them(int& p, int& q) {
    p = q;
    q = p;
}

int main() {
    int a, b;
    std::cin >> a >> b;
    swap_them(a, b);
    std::cout << a << " " << b << "\n";
}
`,
      idiom: 'The library has it: `std::swap(p, q)`.',
    },
    raise: {
      starter: prog`
#include <iostream>
#include <vector>

void raise_all(std::vector<int> xs, int k) {
    for (int& x : xs) x += k;
}

int main() {
    int k, x;
    std::cin >> k;
    std::vector<int> xs;
    while (std::cin >> x) xs.push_back(x);
    raise_all(xs, k);
    for (std::size_t i = 0; i < xs.size(); i++) std::cout << (i ? " " : "") << xs[i];
    std::cout << "\n";
}
`,
      idiom: '`for (int& x : xs)`: the `&` here matters just as much as the one in the parameter.',
    },
    middle: {
      starter: prog`
#include <algorithm>
#include <iostream>
#include <vector>

int middle(std::vector<int>& xs) {
    std::sort(xs.begin(), xs.end());
    return xs[xs.size() / 2];
}

int main() {
    std::vector<int> xs;
    int x;
    while (std::cin >> x) xs.push_back(x);
    std::cout << middle(xs) << "\n";
    for (std::size_t i = 0; i < xs.size(); i++) std::cout << (i ? " " : "") << xs[i];
    std::cout << "\n";
}
`,
      idiom: 'A plain parameter is already a copy. `std::nth_element` finds the middle without sorting everything.',
    },
    cheer: {
      starter: prog`
#include <iostream>
#include <string>

std::string shout(std::string s) {
    return s + "!";
}

int main() {
    std::string word;
    int n;
    std::cin >> word >> n;
    for (int i = 0; i < n; i++) shout(word);
    std::cout << word << "\n";
}
`,
      idiom: '`word += std::string(n, \'!\')` adds them all at once.',
    },
  },
  questions: {
    'pa-val-out': { code: prog`
int twice(int n) {
    n = n * 2;
    return n;
}

int main() {
    int x = 7;
    twice(x);
    std::cout << x;
}` },
    'pa-ref-swap': { answer: 1, explain: 'With `int&` the parameter is the caller\'s own variable under another name.' },
    'pa-sh-after': { code: prog`
void change(
    std::vector<int>& xs
) {
    xs[0] = 9;
}

int main() {
    std::vector<int> nums =
        {1, 2, 3};
    change(nums);
    std::cout << nums[0];
}` },
    'pa-sh-rebind': { explain: 'There is no &, so xs is a copy, and the 9 goes into that one.', code: prog`
void change(
    std::vector<int> xs
) {
    xs[0] = 9;
}

int main() {
    std::vector<int> nums =
        {1, 2, 3};
    change(nums);
    std::cout << nums[0];
}` },
    'pa-sh-cpp': { answer: 0, explain: 'A plain vector parameter copies everything. Write & to share, const & to share for reading.' },
    'pa-sh-append': { prompt: 'A function takes `std::vector<int>& xs`. Which of these can the caller notice afterwards? Select all.' },
    'pa-str-out': { code: prog`
void loud(std::string s) {
    s += "!";
}

int main() {
    std::string word = "ok";
    loud(word);
    std::cout << word;
}` },
    'pa-str-c': { answer: 1, explain: 'A std::string can change. With `std::string&` the function changes the caller\'s own.' },
  },
}
export default pack
