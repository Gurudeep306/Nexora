import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'

const MAIN = 'int main() {\n'
/** More lines at the end of `main`. */
const more = (code: string, lines: string) => code.replace(/}\n$/, () => lines + '}\n')
const read = prog`
#include <iostream>
#include <stdexcept>
#include <string>
#include <vector>

int main() {
    std::string month;
    int count;
    std::cin >> month >> count;
    std::vector<std::string> good;
    for (int i = 1; i <= count; i++) {
        std::string name, text;
        std::cin >> name >> text;
        try {
            std::size_t used = 0;
            int amount = std::stoi(text, &used);
            if (used < text.size()) throw std::invalid_argument("letters left over");
            good.push_back(name + " " + std::to_string(amount));
        } catch (const std::invalid_argument&) {
            std::cout << "Line " << i << ": not a number\n";
        }
    }
    std::cout << "Good lines: " << good.size() << "\n";
}
`
const check = swap(
  read,
  [MAIN, `int to_amount(const std::string& text) {
    std::size_t used = 0;
    int amount;
    try {
        amount = std::stoi(text, &used);
    } catch (const std::invalid_argument&) {
        throw std::invalid_argument("not a number");
    }
    if (used < text.size()) throw std::invalid_argument("not a number");
    if (amount <= 0) throw std::invalid_argument("not above 0");
    return amount;
}

${MAIN}`],
  ['std::size_t used = 0;\n            int amount = std::stoi(text, &used);\n            if (used < text.size()) throw std::invalid_argument("letters left over");\n            good', 'int amount = to_amount(text);\n            good'],
  [String.raw`catch (const std::invalid_argument&) {
            std::cout << "Line " << i << ": not a number\n";`, String.raw`catch (const std::invalid_argument& e) {
            std::cout << "Line " << i << ": " << e.what() << "\n";`],
)
const save = more(swap(check, ['#include <iostream>\n', '#include <fstream>\n#include <iostream>\n']), String.raw`
    {
        std::ofstream out(month + ".txt");
        for (const std::string& line : good) out << line << "\n";
    }

    std::ifstream in(month + ".txt");
    std::string name;
    int amount, lines = 0, total = 0;
    while (in >> name >> amount) {
        lines++;
        total += amount;
    }
    std::cout << month << ".txt: lines " << lines << ", sum " << total << "\n";
`)
const find = more(
  swap(save, [MAIN, String.raw`void look_up(const std::string& month) {
    std::ifstream in(month + ".txt");
    if (!in) {
        std::cout << month << ": no file\n";
        return;
    }
    std::string name, best_name = "nobody";
    int amount, best = 0;
    while (in >> name >> amount) {
        if (amount > best) {
            best_name = name;
            best = amount;
        }
    }
    std::cout << month << ": most from " << best_name << ", " << best << "\n";
}

${MAIN}`]),
  `
    std::string wanted;
    std::cin >> wanted;
    look_up(wanted);
`,
)

const solutions: PackSolutions = {
  read,
  check,
  save,
  find,
  second: prog`
#include <iostream>

int main() {
    int mark, best = 0, second = 0;
    while (std::cin >> mark) {
        if (mark > best) {
            second = best;
            best = mark;
        } else if (mark < best && mark > second) {
            second = mark;
        }
    }
    std::cout << second << "\n";
}
`,
  warmest: prog`
#include <algorithm>
#include <fstream>
#include <iostream>
#include <stdexcept>
#include <string>
#include <vector>

int main() {
    std::ofstream("room.txt") << std::cin.rdbuf();

    std::vector<int> readings;
    int errors = 0;
    std::ifstream f("room.txt");
    std::string line;
    while (std::getline(f, line)) {
        if (line.empty()) continue;
        try {
            readings.push_back(std::stoi(line));
        } catch (const std::invalid_argument&) {
            errors++;
        }
    }
    if (readings.empty()) std::cout << "no readings\n";
    else std::cout << *std::max_element(readings.begin(), readings.end()) << " " << errors << "\n";
}
`,
}
export default solutions
