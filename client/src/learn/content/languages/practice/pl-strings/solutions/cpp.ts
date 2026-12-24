import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  station: prog`
#include <iostream>
#include <string>

int main() {
    // This part reads the line s.
    std::string s;
    std::getline(std::cin, s);

    auto open = s.find('(');
    auto close = s.find(')', open);
    if (open == std::string::npos || close == std::string::npos) {
        std::cout << "none\n";
    } else {
        std::cout << s.substr(open + 1, close - open - 1) << "\n";
    }
}
`,
  surname: prog`
#include <iostream>
#include <sstream>
#include <string>

int main() {
    // This part reads the line s.
    std::string s;
    std::getline(std::cin, s);

    std::istringstream line(s);
    std::string name, result;
    while (std::getline(line, name, ',')) {
        auto space = name.find(' ');
        if (space != std::string::npos) {
            name = name.substr(space + 1) + " " + name.substr(0, space);
        }
        if (!result.empty()) {
            result += ", ";
        }
        result += name;
    }
    std::cout << result << "\n";
}
`,
  playlist: prog`
#include <iostream>
#include <string>
#include <vector>

int main() {
    // This part reads the songs.
    std::vector<std::string> songs;
    for (std::string word; std::cin >> word; ) songs.push_back(word);

    int total = 0;
    for (const std::string &song : songs) {
        auto colon = song.find(':');
        int minutes = std::stoi(song.substr(0, colon));
        int seconds = std::stoi(song.substr(colon + 1));
        total += minutes * 60 + seconds;
    }
    int rest = total % 60;
    std::cout << total / 60 << ":" << (rest < 10 ? "0" : "") << rest << "\n";
}
`,
  lakhs: prog`
#include <iostream>
#include <string>

int main() {
    // This part reads the number as a text.
    std::string digits;
    std::cin >> digits;

    std::string result;
    int n = digits.size();
    for (int i = 0; i < n; i++) {
        int left = n - i;
        if (i > 0 && left >= 3 && left % 2 == 1) {
            result += ',';
        }
        result += digits[i];
    }
    std::cout << result << "\n";
}
`,
}
export default solutions
