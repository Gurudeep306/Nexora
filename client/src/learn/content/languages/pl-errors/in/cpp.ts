import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-err-parse': prog`
int total = 0;                   // @start
for (auto& word : words) {
    try {
        total += stoi(word);     // @try,add
    } catch (invalid_argument&) {
        cout << "skip "          // @fail
             << word << "\n";
    }
}
cout << total;                   // @done`,
    'pl-err-way': prog`
int price(string item) {         // @price
    return menu.at(item);        // @fail
}
int bill(string item) {          // @bill
    int p = price(item);
    return p + 5;                // @add
}
try {                            // @start
    cout << bill("{=item}");     // @show
} catch (out_of_range&) {
    cout << "no bill";           // @catch
}`,
    'pl-err-refuse': prog`
void take(int n) {               // @start
    if (n > balance)
        throw too_much();        // @refuse
    balance -= n;                // @take
}

cout << balance << " left";      // @done`,
    'pl-err-hide': prog`
for (auto& word : words) {       // @start
    try {
        total += stoi(word);     // @read
        count++;
    } catch (invalid_argument&) {
        skipped++;               // @bad
    }
}
// hide it
cout << total / words.size();    // @hide
// say it
cout << total / count << " "
     << skipped;                 // @say`,
  },
  syntax: {
    catch: [
      ['try {', 'start of what may fail'],
      '\n    ',
      ['n = std::stoi(word);', 'if this throws, leave the block'],
      '\n} ',
      ['catch', 'only runs after a failure'],
      ' (const ',
      ['std::invalid_argument', 'the kind of error you expect'],
      ['&', 'look at the error itself, not a copy'],
      ') {\n    n = 0;\n}',
    ],
    way: [
      'int bill(const std::string& item) {\n    int p = ',
      ['price(item)', 'if this throws, bill ends here'],
      ';\n    ',
      ['return p + 5;', 'reached only if all went well'],
      '\n}\n\ntry {\n    std::cout << ',
      ['bill("cake")', 'catches errors from any depth below'],
      ';\n} catch (const std::out_of_range&) {\n    std::cout << "no bill\\n";\n}',
    ],
    refuse: [
      ['if (n > balance)', 'check before anything changes'],
      '\n    ',
      ['throw', 'stop here and report an error'],
      ' ',
      ['std::invalid_argument', 'the kind: a value that makes no sense'],
      '(',
      ['"not enough"', 'the reason, for whoever reads it'],
      ');',
    ],
    quiet: [
      ['std::optional<int>', 'a number, or nothing'],
      ' average(const std::vector<int>& marks) {\n    if (marks.empty()) return ',
      ['std::nullopt', 'says: there is no answer'],
      ';\n    return sum(marks) / (int)marks.size();\n}\n\nif (auto a = average(marks)) std::cout << ',
      ['*a', 'the number inside; look before you take it'],
      ';\nelse std::cout << "no marks";',
    ],
  },
  bridge: {
    catch: {
      code: prog`
try {
    n = std::stoi(word);
} catch (const std::invalid_argument&) {
    n = 0;
}
std::cout << n << "\n";`,
      rows: {
        try: { code: 'std::stoi(word)', look: 'plain call', means: 'throws', note: '`std::cin >> n` throws nothing: it only sets a failed state.' },
        fail: { code: 'catch (const std::invalid_argument&) {', look: 'catch', means: 'takes the kind you name' },
        quiet: { code: 'the program is aborted', look: 'stops' },
      },
    },
    way: {
      code: prog`
int bill(const std::string& item) {
    int p = price(item);
    return p + 5;
}`,
      rows: {
        on: { code: 'write nothing', look: 'nothing', means: 'by itself' },
        see: { code: 'no', look: 'no', note: '`noexcept` promises the opposite: it never throws.' },
        nobody: { code: 'terminate called …', look: 'aborted', note: 'It names the error, but not the calls it passed.' },
      },
    },
    refuse: {
      code: prog`
if (n > balance)
    throw std::invalid_argument("not enough");
balance -= n;`,
      rows: {
        refuse: { code: 'throw std::invalid_argument("…")', look: 'throw' },
        type: { code: 'std::invalid_argument', look: 'invalid_argument' },
        text: { code: 'e.what()', look: 'what()' },
      },
    },
    quiet: {
      code: prog`
std::optional<int> average(const std::vector<int>& marks) {
    if (marks.empty()) return std::nullopt;
    return sum(marks) / (int)marks.size();
}`,
      rows: {
        only: { code: 'catch (const std::invalid_argument&)', look: 'catch (Kind e)', note: '`catch (...)` takes everything. Avoid it.' },
        none: { code: 'std::nullopt', look: 'Optional' },
        bug: { code: 'assert(i < n)', look: 'assert', note: 'A wrong index with `[i]` throws nothing. `.at(i)` does.' },
      },
    },
  },
  labs: {
    catch: {
      code: prog`
#include <iostream>
#include <stdexcept>
#include <string>

int main() {
    for (std::string word : {"7", "x", "5"}) {
        try {
            int n = std::stoi(word);
            std::cout << "read " << n << "\n";
        } catch (const std::invalid_argument&) {
            std::cout << word << " is not a number\n";
        }
    }
}
`,
      out: 'read 7\nx is not a number\nread 5\n',
    },
    way: {
      code: prog`
#include <iostream>
#include <map>
#include <stdexcept>
#include <string>

const std::map<std::string, int> menu = {{"tea", 20}, {"milk", 30}};

int price(const std::string& item) {
    return menu.at(item);       // out_of_range if it is not there
}

int bill(const std::string& item) {
    int p = price(item);
    std::cout << "bill ready\n";
    return p + 5;
}

int main() {
    for (std::string item : {"tea", "cake"}) {
        try {
            int b = bill(item);
            std::cout << b << "\n";
        } catch (const std::out_of_range&) {
            std::cout << "no bill\n";
        }
    }
}
`,
      out: 'bill ready\n25\nno bill\n',
    },
    refuse: {
      code: prog`
#include <iostream>
#include <stdexcept>
#include <string>

int balance = 100;

void take(int n) {
    if (n > balance) {
        throw std::invalid_argument("can't take " + std::to_string(n) + ", only " +
                                    std::to_string(balance) + " left");
    }
    balance -= n;
}

int main() {
    for (int n : {30, 90}) {
        try {
            take(n);
        } catch (const std::invalid_argument& e) {
            std::cout << e.what() << "\n";
        }
        std::cout << balance << " left\n";
    }
}
`,
      out: "70 left\ncan't take 90, only 70 left\n70 left\n",
    },
    quiet: {
      code: prog`
#include <iostream>
#include <optional>
#include <vector>

std::optional<int> average(const std::vector<int>& marks) {
    if (marks.empty()) return std::nullopt;
    int total = 0;
    for (int m : marks) total += m;
    return total / (int)marks.size();
}

int main() {
    std::vector<std::vector<int>> classes = {{80, 90}, {}};
    for (const auto& marks : classes) {
        auto a = average(marks);
        if (a) std::cout << *a << "\n";
        else std::cout << "no marks\n";
    }
}
`,
      out: '85\nno marks\n',
    },
  },
  breaks: {
    catch: {
      code: prog`
#include <iostream>
#include <string>

int main() {
    int total = 0, count = 0;
    for (std::string word : {"7", "x", "5"}) {
        total += std::stoi(word);
        count++;
    }
    std::cout << total << " from " << count << " numbers\n";
}
`,
      kind: 'runtime',
      line: 7,
      shows: "terminate called after throwing an instance of 'std::invalid_argument'\n  what():  stoi\nAborted (core dumped)",
      match: 'std::invalid_argument',
      why: 'stoi can’t make a number from x, and nobody catches the error. So the whole program is aborted, and 5 is never read.',
      fix: prog`
#include <iostream>
#include <stdexcept>
#include <string>

int main() {
    int total = 0, count = 0;
    for (std::string word : {"7", "x", "5"}) {
        try {
            total += std::stoi(word);
            count++;
        } catch (const std::invalid_argument&) {
            // not a number: leave it out
        }
    }
    std::cout << total << " from " << count << " numbers\n";
}
`,
      out: '12 from 2 numbers\n',
    },
    way: {
      code: prog`
#include <iostream>
#include <map>
#include <stdexcept>
#include <string>

const std::map<std::string, int> menu = {{"tea", 20}, {"milk", 30}};

int bill(const std::string& item) {
    return menu.at(item) + 5;
}

int main() {
    try {
        std::cout << bill("cake") << "\n";
    } catch (const std::invalid_argument&) {
        std::cout << "no bill\n";
    }
    std::cout << "bye\n";
}
`,
      kind: 'runtime',
      line: 15,
      shows: "terminate called after throwing an instance of 'std::out_of_range'\n  what():  map::at\nAborted (core dumped)",
      match: 'std::out_of_range',
      why: 'at throws an out_of_range for a missing key. This catch waits for another kind, so the error goes past it and out of the program.',
      fix: prog`
#include <iostream>
#include <map>
#include <stdexcept>
#include <string>

const std::map<std::string, int> menu = {{"tea", 20}, {"milk", 30}};

int bill(const std::string& item) {
    return menu.at(item) + 5;
}

int main() {
    try {
        std::cout << bill("cake") << "\n";
    } catch (const std::out_of_range&) {
        std::cout << "no bill\n";
    }
    std::cout << "bye\n";
}
`,
      out: 'no bill\nbye\n',
    },
    refuse: {
      code: prog`
#include <iostream>
#include <stdexcept>

int balance = 100;

void take(int n) {
    balance -= n;
    if (balance < 0) throw std::invalid_argument("refused");
}

int main() {
    try {
        take(120);
    } catch (const std::invalid_argument& e) {
        std::cout << e.what() << "\n";
    }
    std::cout << balance << " left\n";
}
`,
      kind: 'wrong',
      line: [7, 8],
      shows: 'refused\n-20 left\n',
      why: 'It refuses, but the money is already gone. Throwing an error does not undo the lines before it.',
      fix: prog`
#include <iostream>
#include <stdexcept>

int balance = 100;

void take(int n) {
    if (n > balance) throw std::invalid_argument("refused");
    balance -= n;
}

int main() {
    try {
        take(120);
    } catch (const std::invalid_argument& e) {
        std::cout << e.what() << "\n";
    }
    std::cout << balance << " left\n";
}
`,
      out: 'refused\n100 left\n',
    },
    quiet: {
      code: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> marks = {80, 90};
    int total = 0;
    for (int i = 1; i <= 2; i++) {
        try {
            total += marks.at(i);
        } catch (...) {
        }
    }
    std::cout << total / 2 << "\n";
}
`,
      kind: 'wrong',
      line: [7, 10, 11],
      shows: '45\n',
      why: 'The loop starts at 1 and runs past the end. That bug throws an exception, and the empty `catch (...)` throws it away.',
      fix: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> marks = {80, 90};
    int total = 0;
    for (int i = 0; i < 2; i++) {
        total += marks.at(i);
    }
    std::cout << total / 2 << "\n";
}
`,
      out: '85\n',
    },
  },
  arrange: {
    try: {
      before: prog`
#include <iostream>
#include <stdexcept>
#include <string>

int main() {
    for (std::string word : {"7", "x"}) {`,
      lines: [
        '        int n;',
        '        try {',
        '            n = {{std::stoi(word)|word|word.size()}};',
        '        } catch (const {{std::invalid_argument|std::out_of_range}}&) {',
        '            n = -1;',
        '        }',
        '        std::cout << n << "\\n";',
      ],
      after: prog`
    }
}
`,
      out: '7\n-1\n',
    },
    take: {
      before: prog`
#include <iostream>
#include <stdexcept>

int balance = 100;

int take(int n) {`,
      lines: [
        '    if ({{n > balance|n >= balance|balance > n}}) {',
        '        {{throw|return}} std::invalid_argument("refused");',
        '    }',
        '    balance -= n;',
        '    return balance;',
      ],
      after: prog`
}

int main() {
    for (int n : {100, 1}) {
        try {
            int left = take(n);
            std::cout << left << " left\n";
        } catch (const std::invalid_argument& e) {
            std::cout << e.what() << "\n";
        }
    }
}
`,
      out: '0 left\nrefused\n',
    },
  },
  makes: {
    sum: {
      idiom: 'Catch by `const &`. Keep the `try` short: only the call that may fail.',
      starter: prog`
#include <iostream>
#include <stdexcept>
#include <string>

int main() {
    int count;
    std::cin >> count;
    int total = 0, bad = 0;
    for (int i = 0; i < count; i++) {
        std::string word;
        std::cin >> word;
        // a number goes into total, anything else is counted in bad
        bad++;
    }
    std::cout << total << " " << bad << "\n";
}
`,
    },
    order: {
      idiom: 'Only main has a `try`. price and total stay free of it.',
      starter: prog`
#include <iostream>
#include <map>
#include <stdexcept>
#include <string>
#include <vector>

const std::map<std::string, int> menu = {{"tea", 20}, {"milk", 30}};

int price(const std::string& item) {
    return menu.at(item);       // out_of_range if it is not there
}

int total(const std::vector<std::string>& items) {
    int result = 0;
    for (const auto& item : items) result += price(item);
    return result;
}

int main() {
    int count;
    std::cin >> count;
    std::vector<std::string> items(count);
    for (auto& item : items) std::cin >> item;
    // what if an item is not on the menu?
    std::cout << total(items) << "\n";
}
`,
    },
    withdraw: {
      idiom: '`if (n <= 0 || n > balance)` says both reasons in one line.',
      starter: prog`
#include <iostream>
#include <stdexcept>

int balance = 100;

int take(int n) {
    // refuse first: throw std::invalid_argument("refused")
    balance -= n;
    return balance;
}

int main() {
    int count, n;
    std::cin >> count;
    while (std::cin >> n) {
        try {
            int left = take(n);
            std::cout << left << "\n";
        } catch (const std::invalid_argument& e) {
            std::cout << e.what() << "\n";
        }
    }
}
`,
    },
    average: {
      idiom: 'A function for this would hand back a `std::optional<int>`.',
      starter: prog`
#include <iostream>
#include <stdexcept>
#include <string>

int main() {
    int words;
    std::cin >> words;
    int total = 0, count = 0, skipped = 0;
    for (int i = 0; i < words; i++) {
        std::string word;
        std::cin >> word;
        // which words count, and which are skipped?
        total += (int)word.size();
    }
    std::cout << total + count << " " << skipped << "\n";
}
`,
    },
  },
  questions: {
    'err-says': { options: ['It throws an exception', 'It hands back an error beside the number', 'It hands back a box: either the number or an error', 'It hands back something that looks like an answer, without a word'], explain: '`std::stoi` has no number to hand back, so it throws. Without somebody to catch it, the program stops.' },
  },
}
export default pack
