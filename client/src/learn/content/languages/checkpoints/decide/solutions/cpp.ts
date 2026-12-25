import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'

const again = prog`
#include <iostream>

int main() {
    int secret;
    std::cin >> secret;

    bool found = false;
    while (!found) {
        int guess;
        std::cin >> guess;
        if (guess > secret) {
            std::cout << guess << ": too high\n";
        } else if (guess < secret) {
            std::cout << guess << ": too low\n";
        } else {
            std::cout << guess << ": correct\n";
            found = true;
        }
    }
}
`
const seven = swap(
  again,
  ['bool found = false;\n', 'int used = 0;\n    bool found = false;\n'],
  ['while (!found)', 'while (!found && used < 7)'],
  ['std::cin >> guess;\n', 'std::cin >> guess;\n        used++;\n'],
  ['true;\n        }\n    }\n', String.raw`true;
        }
    }

    if (found) {
        std::cout << "You got it in " << used << (used == 1 ? " try!\n" : " tries!\n");
    } else {
        std::cout << "Out of tries. It was " << secret << ".\n";
    }
`],
)

const solutions: PackSolutions = {
  answer: prog`
#include <iostream>

int main() {
    int secret, guess;
    std::cin >> secret >> guess;

    if (guess > secret) {
        std::cout << guess << ": too high\n";
    } else if (guess < secret) {
        std::cout << guess << ": too low\n";
    } else {
        std::cout << guess << ": correct\n";
    }
}
`,
  again,
  seven,
  close: swap(
    seven,
    ['#include <iostream>\n', '#include <cstdlib>\n#include <iostream>\n'],
    [String.raw`too high\n`, 'too high '],
    [String.raw`too low\n`, 'too low '],
    [String.raw`correct\n`, 'correct'],
    ['found = true;\n        }\n', String.raw`found = true;
        }

        int away = std::abs(guess - secret);
        for (int i = 0; i < away && i < 20; i++) {
            std::cout << "*";
        }
        std::cout << "\n";
`],
  ),
  parking: prog`
#include <iostream>

int main() {
    int cars;
    std::cin >> cars;

    int total = 0;
    for (int i = 0; i < cars; i++) {
        int hours;
        std::cin >> hours;
        int price = 30;
        if (hours > 2) price += (hours - 2) * 10;
        if (price > 100) price = 100;
        total += price;
    }
    std::cout << total << "\n";
}
`,
  board: prog`
#include <iostream>

int main() {
    int n;
    std::cin >> n;

    for (int row = 0; row < n; row++) {
        for (int col = 0; col < n; col++) {
            if ((row + col) % 2 == 0) {
                std::cout << "#";
            } else {
                std::cout << ".";
            }
        }
        std::cout << "\n";
    }
}
`,
}
export default solutions
