import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'cpp',
  tasks: {
    lock: {
      starter: prog`
#include <iostream>
#include <string>

// ---- the module ----
namespace lock {
static const int code = 4711;
static int tries = 0;    // wrong ones in a row

std::string attempt(int number) {
    tries++;
    return number == code ? "open" : "wrong";    // your code here
}
}

// ---- main ----
int main() {
    for (int number; std::cin >> number; ) {
        std::cout << lock::attempt(number) << "\n";
    }
}
`,
      idiom: 'For two locks you need two counts. Then a `class` with a private `tries` is the better home.',
    },
    clash: {
      starter: prog`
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
        // your code here
        owner[name] = module;
    }

    for (const std::string &name : names) {
        if (clash.contains(name)) std::cout << name << "\n";
    }
    if (clash.empty()) std::cout << "no clash\n";
}
`,
      idiom: 'A `namespace` puts an end to such a clash: `cart::add` and `prices::add` are two names.',
    },
    newer: {
      starter: prog`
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
    return parts(a)[0] - parts(b)[0];    // your code here
}

int main() {
    std::string a, b;
    std::cin >> a >> b;
    int result = compare(a, b);
    std::cout << (result == 0 ? "same" : result > 0 ? a : b) << "\n";
}
`,
      idiom: 'Two vectors compare in just this way by themselves: `parts(a) < parts(b)`.',
    },
    'load-order': {
      starter: prog`
#include <iostream>
#include <map>
#include <set>
#include <sstream>
#include <string>
#include <vector>

std::map<std::string, std::vector<std::string>> needs;
std::set<std::string> loaded;

void load(const std::string &name) {
    std::cout << name << " needs " << needs[name].size() << "\n";    // your code here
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
      idiom: 'Build tools work in this way too: first everything a file needs, then the file, and nothing twice.',
    },
  },
}
export default pack
