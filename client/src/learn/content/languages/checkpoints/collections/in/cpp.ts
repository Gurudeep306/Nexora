import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'cpp',
  starter: prog`
#include <iostream>
#include <string>

int main() {
    int n;
    std::cin >> n;

    for (int i = 0; i < n; i++) {
        std::string item;
        int pieces, price;
        std::cin >> item >> pieces >> price;
        std::cout << item << " " << pieces << " " << price << "\n";
    }
}
`,
  idioms: {
    sum: 'Work out `money` once per sale. The next steps need it too.',
    biggest: 'Keep the money and the name side by side, and change both in one `if`.',
    items: '`sold[item] += money` starts a new item at 0 by itself.',
    top: '`std::ranges::stable_sort` leaves equal ones in their order. Plain `sort` does not promise that.',
    seats: '`row.find(std::string(k, \'.\'))` asks the whole question at once.',
    both: 'A `std::set` keeps every thing once, and in order.',
  },
  tasks: {
    seats: { starter: prog`
#include <iostream>
#include <string>
#include <vector>

int main() {
    int rows, k;
    std::cin >> rows >> k;
    std::vector<std::string> hall(rows);
    for (std::string& row : hall) std::cin >> row;

    std::cout << hall[0] << " " << k << "\n";
}
` },
    both: { starter: prog`
#include <iostream>
#include <sstream>
#include <string>
#include <vector>

std::vector<std::string> read_words() {
    std::string line, word;
    std::getline(std::cin, line);
    std::istringstream in(line);
    std::vector<std::string> words;
    while (in >> word) words.push_back(word);
    return words;
}

int main() {
    std::vector<std::string> first = read_words();
    std::vector<std::string> second = read_words();

    std::cout << first.size() << " " << second.size() << "\n";
}
` },
  },
  questions: {
    places: { code: 'std::vector<int> xs = {{=a}, {=b}, {=c}, {=d}};\nxs[1] = xs[2];\nstd::cout << xs[1] + xs[3] << "\\n";' },
    fields: { code: 'std::string line = "{=s}";\nint pieces = 1;\nfor (char ch : line) {\n    if (ch == \',\') pieces++;\n}\nstd::cout << pieces << "\\n";' },
    all: { code: 'std::vector<int> xs = {{=a}, {=b}, {=c}};\nint total = 0;\nfor (int i = 1; i < (int)xs.size(); i++) {\n    total += xs[i];\n}\nstd::cout << total << "\\n";', line: 3, fix: 'for (int i = 0; i < (int)xs.size(); i++) {', why: 'The first number is at place 0. Starting at 1 leaves it out.' },
    column: { code: 'std::vector<std::vector<int>> grid = {{1, 2, 3}, {4, 5, 6}};\nint total = 0;\nfor (auto& row : grid) {\n    total += row[{=c}];\n}\nstd::cout << total << "\\n";' },
    letters: { code: 'std::map<char, int> count;\nfor (char ch : std::string("{=w}")) {\n    count[ch]++;\n}\nstd::cout << count[\'{=x}\'] << " " << count.size() << "\\n";' },
    cheaper: { code: 'int total = 0;\nfor (int p : {{=a}, {=b}, {=c}}) {\n    if (p < 100) continue;\n    total += p - 10;\n}\nstd::cout << total << "\\n";' },
    tea: { code: 'std::vector<std::pair<std::string, int>> sales = {{"tea", {=a}}, {"pen", {=b}}, {"tea", {=c}}};\nstd::map<std::string, int> sold;\nfor (auto& [item, pieces] : sales) {\n    sold[item] = pieces;\n}\nstd::cout << sold["tea"] << "\\n";', line: 4, fix: '    sold[item] += pieces;', why: 'The second tea replaces the first one. The new pieces have to be added to the old.' },
    around: { code: 'std::string word = "{=w}";\nstd::string out;\nfor (char ch : word) {\n    out = ch + out;\n}\nstd::cout << out << "\\n";' },
    marks: { code: 'std::vector<int> marks = {{=a}, {=b}, {=c}};\nstd::sort(marks.begin(), marks.end());\nfor (int m : marks) std::cout << m << " ";', line: 2, fix: 'std::sort(marks.rbegin(), marks.rend());', why: 'Sorting goes from small to large, unless you say otherwise.' },
    different: { code: 'std::set<int> seen;\nfor (int x : {{=a}, {=b}, {=c}, {=d}, {=e}}) {\n    seen.insert(x);\n}\nstd::cout << seen.size() << "\\n";' },
  },
}
export default pack
