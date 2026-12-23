import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'cpp',
  starter: prog`
#include <iostream>

int main() {
    int secret, guess;
    std::cin >> secret >> guess;

    std::cout << guess << "\n";
}
`,
  idioms: {
    answer: 'One chain: `if`, `else if`, `else`. The last case needs no question.',
    again: '`while (!found)` reads like a sentence. A `bool` prints as 0 or 1, but nobody prints it here.',
    seven: 'A small choice inside a line, in brackets: `(used == 1 ? "try" : "tries")`.',
    close: 'Shorter, without a loop: `std::string(std::min(away, 20), \'*\')`.',
    parking: '`std::min(price, 100)` stops the price in one word.',
    board: '`(row + col) % 2` changes with every step, right or down.',
  },
  tasks: {
    parking: {
      starter: prog`
#include <iostream>

int main() {
    int cars;
    std::cin >> cars;

    std::cout << cars << "\n";
}
`,
    },
    board: {
      starter: prog`
#include <iostream>

int main() {
    int n;
    std::cin >> n;

    std::cout << n << "\n";
}
`,
    },
  },
  questions: {
    points: { code: 'int age = {=age}, points = 0;\nif (age >= 12) points += 1;\nif (age < 12 || age > 60) points += 10;\nif (!(age < 18)) points += 100;\nstd::cout << points << "\\n";' },
    triangle: { code: 'int count = 0;\nfor (int r = 1; r <= {=n}; r++) {\n    for (int c = 1; c <= r; c++) {\n        count++;\n    }\n}\nstd::cout << count << "\\n";' },
    chain: { code: 'int n = {=n};\nif (n >= {=a}) {\n    std::cout << "{=x}\\n";\n} else if (n >= {=b}) {\n    std::cout << "{=y}\\n";\n} else {\n    std::cout << "{=z}\\n";\n}' },
    sum: { code: 'int total = 0;\nfor (int i = 1; i < {=n}; i++) {\n    total += i;\n}\nstd::cout << total << "\\n";', line: 2, fix: 'for (int i = 1; i <= {=n}; i++) {', why: 'With `<` the loop ends before {=n} is added. `<=` includes it.' },
    guard: { code: 'int x = 0;\nif (x {=cmp} 0 {=op} 10 / x > 2) {\n    std::cout << "yes\\n";\n} else {\n    std::cout << "no\\n";\n}', prints: ['no\n', 'yes\n'] },
    halves: { code: 'int n = {=n}, rounds = 0;\nwhile (n > 1) {\n    n = n / 2;\n    rounds++;\n}\nstd::cout << rounds << " " << n << "\\n";' },
    stairs: { code: 'for (int r = 1; r <= {=n}; r++) {\n    for (int c = 1; c <= {=n}; c++) {\n        std::cout << "*";\n    }\n    std::cout << "\\n";\n}', line: 2, fix: '    for (int c = 1; c <= r; c++) {', why: 'Every row gets {=n} stars. The inner loop has to end at the number of the row.' },
    'two-ifs': { code: 'int n = {=n};\nif (n % 3 == 0) n = n + 1;\nif (n % 2 == 0) n = n + 10;\nstd::cout << n << "\\n";' },
    largest: { code: 'std::vector<int> temps = {{=a}, {=b}, {=c}};\nint best = 0;\nfor (int t : temps) {\n    if (t > best) best = t;\n}\nstd::cout << best << "\\n";', line: 2, fix: 'int best = temps[0];', why: 'All of them are below 0, so nothing ever beats the 0. Start with the first number of the list.' },
    skip: { code: 'int total = 0;\nfor (int i = 1; i <= 10; i++) {\n    if (i % 2 == 0) continue;\n    if (i > {=m}) break;\n    total += i;\n}\nstd::cout << total << "\\n";' },
  },
}
export default pack
