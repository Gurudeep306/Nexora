import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'cpp',
  starter: prog`
#include <iostream>
#include <string>

int main() {
    std::string place;
    std::getline(std::cin, place);

    std::cout << place << "\n";
}
`,
  idioms: {
    read: '`std::getline` for text with spaces, `>>` for numbers, one after the other.',
    share: 'Two `int` divided give an `int`, so nothing has to be cut off.',
    tip: '`std::fixed` and `std::setprecision(2)` stay on for everything printed after them.',
    tidy: '`std::setw(10)` counts for the next value only, so write it each time.',
    notes: 'Take the notes off step by step: `amount %= 500`.',
    secret: 'A `char` is a small number, so `letter - \'A\'` is its place in the alphabet.',
  },
  tasks: {
    notes: {
      starter: prog`
#include <iostream>

int main() {
    int amount;
    std::cin >> amount;

    std::cout << amount << "\n";
}
`,
    },
    secret: {
      starter: prog`
#include <iostream>

int main() {
    char letter;
    int k;
    std::cin >> letter >> k;

    std::cout << letter << " " << k << "\n";
}
`,
    },
  },
  questions: {
    copy: { code: 'int a = {=a};\nint b = a;\na = a + {=c};\nstd::cout << b << " " << a << "\\n";' },
    bits: { code: 'int a = {=a};\nint b = {=b};\nstd::cout << (a & b) << " " << (a | b) << " " << (a ^ b) << "\\n";' },
    average: { code: 'int a = {=a};\nint b = {=b};\ndouble average = (a + b) / 2;\nstd::cout << average << "\\n";', line: 3, fix: 'double average = (a + b) / 2.0;', why: 'Two `int` divided give an `int`: the half is lost before it reaches the `double`.' },
    join: { code: 'std::string a = "{=a}";\nstd::string b = "{=b}";\nstd::cout << a + b << "\\n";' },
    update: { code: 'int x = {=x};\nint y = x * 2;\nx = y - 1;\ny = y + x;\nstd::cout << x << " " << y << "\\n";' },
    'read-two': { code: 'std::string a, b;\nstd::cin >> a >> b;\nstd::cout << a + b << "\\n";', line: 1, fix: 'int a, b;', why: '`>>` reads what the variable can hold. Into a `std::string` it reads text, and `+` puts two texts together.' },
    divide: { code: 'int a = {=a};\nint b = {=b};\nstd::cout << a / b << " " << a % b << "\\n";' },
    letter: { code: 'char letter = \'{=a}\';\nletter = letter + {=k};\nstd::cout << letter << "\\n";' },
    equal: { code: 'double a = {=a};\ndouble b = {=b};\nstd::cout << (a + b == {=s}) << "\\n";', prints: ['0\n', '1\n'] },
    shift: { code: 'int n = {=n};\nstd::cout << (n << {=k}) << " " << (n >> 1) << "\\n";' },
  },
}
export default pack
