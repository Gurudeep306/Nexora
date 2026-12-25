import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'cpp',
  starter: prog`
#include <iostream>
#include <string>

int main() {
    std::string month;
    int count;
    std::cin >> month >> count;
    int good = 0;
    for (int i = 1; i <= count; i++) {
        std::string name, text;
        std::cin >> name >> text;
    }
    std::cout << "Good lines: " << good << "\n";
}
`,
  idioms: {
    read: '`std::stoi(text, &used)` also says how many letters it used. That should be all of them.',
    check: '`throw std::invalid_argument("…")` fails with a reason. `e.what()` has it.',
    save: 'The file closes itself at the brace where its variable ends.',
    find: 'Opening does not throw here. `if (!in)` asks whether it worked.',
    second: 'Sorting would do it too. Finding a mistake is another skill.',
    warmest: '`std::max_element` gives the place of the largest, so there is a `*` in front.',
  },
  tasks: {
    second: { starter: prog`
#include <iostream>

int main() {
    int mark, best = 0, second = 0;
    while (std::cin >> mark) {
        if (mark > best) {
            best = mark;
        } else if (mark > second) {
            second = mark;
        }
    }
    std::cout << second << "\n";
}
` },
    warmest: { starter: prog`
#include <fstream>
#include <iostream>
#include <string>

int main() {
    std::ofstream("room.txt") << std::cin.rdbuf();

    std::ifstream f("room.txt");
    std::string line;
    while (std::getline(f, line)) {
        std::cout << line << "\n";
    }
}
` },
  },
  questions: {
    way: { top: 'void work(int n) {\n    std::cout << "1 ";\n    if (n < 0) throw std::invalid_argument("below 0");\n    std::cout << "2 ";\n}', code: 'try {\n    work({=n});\n} catch (const std::invalid_argument&) {\n    std::cout << "3 ";\n}\nstd::cout << "4\\n";' },
    modes: { code: '{ std::ofstream f("list.txt"); f << "{=a}\\n"; }\n{ std::ofstream f("list.txt"); f << "{=b}\\n"; }\n{ std::ofstream f("list.txt", std::ios::app); f << "{=c}\\n"; }\n\nstd::ifstream f("list.txt");\nstd::cout << f.rdbuf();' },
    trace: { code: 'std::vector<int> xs = {{=a}, {=b}, {=c}, {=d}};\nint best = xs[0];\nfor (int x : xs) {\n    if (x > best) best = x;\n    std::cout << best << " ";\n}' },
    menu: { top: 'const std::map<std::string, int> menu = {{"tea", 20}, {"milk", 30}};\n\nint total(const std::vector<std::string>& items) {\n    int result = 0;\n    for (const auto& item : items) result += menu.at(item);\n    return result;\n}', code: 'try {\n    std::cout << total({"tea", "{=x}", "milk"}) << "\\n";\n} catch (const std::out_of_range&) {\n    std::cout << "no bill\\n";\n}' },
    warmer: { code: 'std::vector<int> xs = {{=a}, {=b}, {=c}, {=d}};\nint warmer = 0;\nfor (int i = 1; i < 4; i++) {\n    if (xs[i] > xs[0]) warmer++;\n}\nstd::cout << warmer << "\\n";', line: 4, fix: '    if (xs[i] > xs[i - 1]) warmer++;', why: 'Every day is compared with the first one. The day before it is at place `i - 1`.' },
    blank: { code: '{ std::ofstream f("list.txt"); f << "{=text}"; }\n\nstd::ifstream f("list.txt");\nstd::string line;\nint number = 0;\nwhile (std::getline(f, line)) {\n    number++;\n    if (line.empty()) continue;\n    std::cout << number << " ";\n}' },
    refuse: { top: 'int balance = {=b};\n\nvoid take(int n) {\n    if (n > balance) throw std::invalid_argument("refused");\n    balance -= n;\n}', code: 'try {\n    take(-5);\n} catch (const std::invalid_argument& e) {\n    std::cout << e.what() << " ";\n}\nstd::cout << balance << "\\n";', line: 4, fix: '    if (n <= 0 || n > balance) throw std::invalid_argument("refused");', why: '−5 is not more than the balance, so it gets through. Taking −5 away even adds 5.' },
    missing: { code: '{ std::ofstream f("best.txt"); f << 70; }\n\nint best = 5;\nstd::ifstream f("{=f}");\nif (f) f >> best;\nstd::cout << best << "\\n";' },
    hidden: { top: 'int to_number(const std::string& word) {\n    try {\n        return std::stoi(word);\n    } catch (const std::invalid_argument&) {\n        return 0;\n    }\n}', code: 'std::vector<std::string> words = {"{=a}", "x", "{=b}"};\nint total = 0;\nfor (const auto& word : words) total += to_number(word);\nstd::cout << total / 3 << "\\n";' },
  },
}
export default pack
