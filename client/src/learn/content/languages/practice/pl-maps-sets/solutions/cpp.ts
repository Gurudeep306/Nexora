import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  inside: prog`
#include <iostream>
#include <set>
#include <string>
#include <vector>

int main() {
    // This part reads the names.
    std::vector<std::string> names;
    for (std::string word; std::cin >> word; ) names.push_back(word);

    std::set<std::string> inside;
    for (const std::string &name : names) {
        if (inside.contains(name)) {
            inside.erase(name);
        } else {
            inside.insert(name);
        }
    }
    std::cout << inside.size() << "\n";
}
`,
  socks: prog`
#include <iostream>
#include <map>
#include <string>
#include <vector>

int main() {
    // This part reads the socks.
    std::vector<std::string> socks;
    for (std::string word; std::cin >> word; ) socks.push_back(word);

    std::map<std::string, int> count;
    for (const std::string &sock : socks) {
        count[sock]++;
    }
    int pairs = 0;
    for (const auto &[colour, n] : count) {
        pairs += n / 2;
    }
    std::cout << pairs << "\n";
}
`,
  letters: prog`
#include <iostream>
#include <map>
#include <string>
#include <vector>

int main() {
    // This part reads the names.
    std::vector<std::string> names;
    for (std::string word; std::cin >> word; ) names.push_back(word);

    std::map<char, std::vector<std::string>> groups;
    for (const std::string &name : names) {
        groups[name[0]].push_back(name);
    }
    for (const auto &[letter, group] : groups) {
        std::cout << letter;
        for (const std::string &name : group) {
            std::cout << " " << name;
        }
        std::cout << "\n";
    }
}
`,
  tickets: prog`
#include <iostream>
#include <map>
#include <set>
#include <string>
#include <vector>

int main() {
    // This part reads the tickets into a map: next[from] is to.
    std::map<std::string, std::string> next;
    std::vector<std::string> cities;    // every from, as the tickets lie
    for (std::string from, to; std::cin >> from >> to; ) {
        next[from] = to;
        cities.push_back(from);
    }

    std::set<std::string> reached;
    for (const auto &[from, to] : next) {
        reached.insert(to);
    }
    std::string city;
    for (const std::string &from : cities) {
        if (!reached.contains(from)) {
            city = from;
        }
    }
    std::cout << city << "\n";
    while (next.contains(city)) {
        city = next[city];
        std::cout << city << "\n";
    }
}
`,
}
export default solutions
