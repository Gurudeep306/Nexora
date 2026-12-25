import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'cpp',
  tasks: {
    station: {
      starter: prog`
#include <iostream>
#include <string>

int main() {
    // This part reads the line s.
    std::string s;
    std::getline(std::cin, s);

    std::cout << s << "\n";    // your code here
}
`,
      idiom: 'The second number of `substr` is a length, not a position. Hence `close - open - 1`.',
    },
    surname: {
      starter: prog`
#include <iostream>
#include <sstream>
#include <string>

int main() {
    // This part reads the line s.
    std::string s;
    std::getline(std::cin, s);

    std::cout << s << "\n";    // your code here
}
`,
      idiom: '`std::getline` with a third argument cuts at that character. A line becomes a stream first.',
    },
    playlist: {
      starter: prog`
#include <iostream>
#include <string>
#include <vector>

int main() {
    // This part reads the songs.
    std::vector<std::string> songs;
    for (std::string word; std::cin >> word; ) songs.push_back(word);

    std::cout << songs[0] << "\n";    // your code here
}
`,
      idiom: 'C++20 has `std::format("{}:{:02}", m, s)` for this, in `<format>`.',
    },
    lakhs: {
      starter: prog`
#include <iostream>
#include <string>

int main() {
    // This part reads the number as a text.
    std::string digits;
    std::cin >> digits;

    std::cout << digits << "\n";    // your code here
}
`,
      idiom: "`result += ','` grows the text at its end, which is cheap. `insert` in the middle would move all that follows.",
    },
  },
}
export default pack
