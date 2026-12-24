import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  lock: prog`
#include <iostream>
#include <string>

// ---- the module ----
namespace lock {
static const int code = 4711;
static int tries = 0;    // wrong ones in a row

std::string attempt(int number) {
    if (tries == 3) {
        return "locked";
    }
    if (number == code) {
        tries = 0;
        return "open";
    }
    tries++;
    return "wrong";
}
}

// ---- main ----
int main() {
    for (int number; std::cin >> number; ) {
        std::cout << lock::attempt(number) << "\n";
    }
}
`,
  clash: prog`
#include <iostream>
#include <map>
#include <set>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> names;              // in the order they are first read
    std::map<std::string, std::string> owner;    // name -> the module that had it first
    std::set<std::string> clash;

    // This part reads one word after the other, and cuts it at the dot.
    for (std::string word; std::cin >> word; ) {
        std::string module = word.substr(0, word.find('.'));
        std::string name = word.substr(word.find('.') + 1);
        if (!owner.contains(name)) {
            names.push_back(name);
            owner[name] = module;
        } else if (owner[name] != module) {
            clash.insert(name);
        }
    }

    for (const std::string &name : names) {
        if (clash.contains(name)) std::cout << name << "\n";
    }
    if (clash.empty()) std::cout << "no clash\n";
}
`,
  newer: prog`
#include <iostream>
#include <sstream>
#include <string>
#include <vector>

// This part cuts a version into its three numbers.
std::vector<int> parts(const std::string &version) {
    std::istringstream in(version);
    std::vector<int> numbers;
    for (std::string part; std::getline(in, part, '.'); ) numbers.push_back(std::stoi(part));
    return numbers;
}

// below 0 if a is older, above 0 if a is newer, 0 if they are the same
int compare(const std::string &a, const std::string &b) {
    std::vector<int> x = parts(a), y = parts(b);
    for (int i = 0; i < 3; i++) {
        if (x[i] != y[i]) {
            return x[i] - y[i];
        }
    }
    return 0;
}

int main() {
    std::string a, b;
    std::cin >> a >> b;
    int result = compare(a, b);
    std::cout << (result == 0 ? "same" : result > 0 ? a : b) << "\n";
}
`,
  'load-order': prog`
#include <iostream>
#include <map>
#include <set>
#include <sstream>
#include <string>
#include <vector>

std::map<std::string, std::vector<std::string>> needs;
std::set<std::string> loaded;

void load(const std::string &name) {
    if (loaded.contains(name)) {
        return;
    }
    for (const std::string &other : needs[name]) {
        load(other);
    }
    std::cout << name << "\n";
    loaded.insert(name);
}

int main() {
    // This part reads the lines.
    std::string first;
    for (std::string line; std::getline(std::cin, line); ) {
        std::istringstream words(line);
        std::string name;
        words >> name;
        if (first.empty()) first = name;
        for (std::string other; words >> other; ) needs[name].push_back(other);
    }
    load(first);
}
`,
}
export default solutions
