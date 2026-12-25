import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'cpp',
  tasks: {
    inside: {
      starter: prog`
#include <iostream>
#include <set>
#include <string>
#include <vector>

int main() {
    // This part reads the names.
    std::vector<std::string> names;
    for (std::string word; std::cin >> word; ) names.push_back(word);

    std::set<std::string> inside;
    // your code here
    std::cout << inside.size() << "\n";
}
`,
      idiom: '`erase` says how many it took out: `if (inside.erase(name) == 0) inside.insert(name);`.',
    },
    socks: {
      starter: prog`
#include <iostream>
#include <map>
#include <string>
#include <vector>

int main() {
    // This part reads the socks.
    std::vector<std::string> socks;
    for (std::string word; std::cin >> word; ) socks.push_back(word);

    int pairs = 0;    // your code here
    std::cout << pairs << "\n";
}
`,
      idiom: '`count[sock]++` works for a new colour too: a missing number starts at 0.',
    },
    letters: {
      starter: prog`
#include <iostream>
#include <map>
#include <string>
#include <vector>

int main() {
    // This part reads the names.
    std::vector<std::string> names;
    for (std::string word; std::cin >> word; ) names.push_back(word);

    std::cout << names[0] << "\n";    // your code here
}
`,
      idiom: '`groups[letter]` makes an empty list for a new letter by itself, and `std::map` keeps the letters sorted.',
    },
    tickets: {
      starter: prog`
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

    std::cout << cities[0] << "\n";    // your code here
}
`,
      idiom: 'Ask with `contains` first: `next[city]` would put a missing city into the map.',
    },
  },
}
export default pack
