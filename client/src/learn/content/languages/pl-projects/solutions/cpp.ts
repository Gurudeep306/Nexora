import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  total: prog`
#include <iostream>
#include <numeric>
#include <string>
#include <vector>

int total(const std::vector<int>& amounts) {
    return std::accumulate(amounts.begin(), amounts.end(), 0);
}

int main() {
    std::string command, name;
    int amount;
    std::vector<int> expenses;
    while (std::cin >> command >> name >> amount) {
        expenses.push_back(amount);
    }
    std::cout << "total " << total(expenses) << "\n";
}
`,
  refuse: prog`
#include <iostream>
#include <numeric>
#include <string>
#include <vector>

int total(const std::vector<int>& amounts) {
    return std::accumulate(amounts.begin(), amounts.end(), 0);
}

int main() {
    std::string command, name;
    int amount;
    std::vector<int> expenses;
    while (std::cin >> command >> name >> amount) {
        if (amount < 1) {
            std::cout << "refused " << amount << "\n";
            continue;
        }
        expenses.push_back(amount);
    }
    std::cout << "total " << total(expenses) << "\n";
}
`,
  undo: prog`
#include <iostream>
#include <numeric>
#include <string>
#include <vector>

int total(const std::vector<int>& amounts) {
    return std::accumulate(amounts.begin(), amounts.end(), 0);
}

int main() {
    std::string command, name;
    int amount;
    std::vector<int> expenses;
    while (std::cin >> command) {
        if (command == "undo") {
            if (!expenses.empty()) expenses.pop_back();
            continue;
        }
        std::cin >> name >> amount;
        if (amount < 1) {
            std::cout << "refused " << amount << "\n";
            continue;
        }
        expenses.push_back(amount);
    }
    std::cout << "total " << total(expenses) << "\n";
}
`,
  groups: prog`
#include <iostream>
#include <numeric>
#include <string>
#include <utility>
#include <vector>

using Sums = std::vector<std::pair<std::string, int>>;

Sums by_category(const Sums& expenses) {
    Sums sums;
    for (const auto& [category, amount] : expenses) {
        size_t at = 0;
        while (at < sums.size() && sums[at].first != category) at++;
        if (at == sums.size()) sums.push_back({category, 0});
        sums[at].second += amount;
    }
    return sums;
}

int total(const Sums& expenses) {
    int sum = 0;
    for (const auto& [category, amount] : expenses) sum += amount;
    return sum;
}

int main() {
    std::string command, name;
    int amount;
    Sums expenses;
    while (std::cin >> command) {
        if (command == "undo") {
            if (!expenses.empty()) expenses.pop_back();
            continue;
        }
        std::cin >> name >> amount;
        if (amount < 1) {
            std::cout << "refused " << amount << "\n";
            continue;
        }
        expenses.push_back({name, amount});
    }

    Sums sums = by_category(expenses);
    for (const auto& [category, sum] : sums) {
        std::cout << category << " " << sum << "\n";
    }
    std::cout << "total " << total(expenses) << "\n";
}
`,
  order: prog`
#include <algorithm>
#include <iostream>
#include <numeric>
#include <string>
#include <utility>
#include <vector>

using Sums = std::vector<std::pair<std::string, int>>;

Sums by_category(const Sums& expenses) {
    Sums sums;
    for (const auto& [category, amount] : expenses) {
        size_t at = 0;
        while (at < sums.size() && sums[at].first != category) at++;
        if (at == sums.size()) sums.push_back({category, 0});
        sums[at].second += amount;
    }
    return sums;
}

int total(const Sums& expenses) {
    int sum = 0;
    for (const auto& [category, amount] : expenses) sum += amount;
    return sum;
}

int main() {
    std::string command, name;
    int amount;
    Sums expenses;
    while (std::cin >> command) {
        if (command == "undo") {
            if (!expenses.empty()) expenses.pop_back();
            continue;
        }
        std::cin >> name >> amount;
        if (amount < 1) {
            std::cout << "refused " << amount << "\n";
            continue;
        }
        expenses.push_back({name, amount});
    }

    Sums sums = by_category(expenses);
    std::stable_sort(sums.begin(), sums.end(), [](const auto& a, const auto& b) { return a.second > b.second; });
    for (const auto& [category, sum] : sums) {
        std::cout << category << " " << sum << "\n";
    }
    std::cout << "total " << total(expenses) << "\n";
}
`,
  limits: prog`
#include <algorithm>
#include <iostream>
#include <map>
#include <numeric>
#include <string>
#include <utility>
#include <vector>

using Sums = std::vector<std::pair<std::string, int>>;

Sums by_category(const Sums& expenses) {
    Sums sums;
    for (const auto& [category, amount] : expenses) {
        size_t at = 0;
        while (at < sums.size() && sums[at].first != category) at++;
        if (at == sums.size()) sums.push_back({category, 0});
        sums[at].second += amount;
    }
    return sums;
}

int total(const Sums& expenses) {
    int sum = 0;
    for (const auto& [category, amount] : expenses) sum += amount;
    return sum;
}

int main() {
    std::string command, name;
    int amount;
    Sums expenses;
    std::map<std::string, int> limits;
    while (std::cin >> command) {
        if (command == "undo") {
            if (!expenses.empty()) expenses.pop_back();
            continue;
        }
        std::cin >> name >> amount;
        if (command == "limit") {
            limits[name] = amount;
            continue;
        }
        if (amount < 1) {
            std::cout << "refused " << amount << "\n";
            continue;
        }
        expenses.push_back({name, amount});
    }

    Sums sums = by_category(expenses);
    std::stable_sort(sums.begin(), sums.end(), [](const auto& a, const auto& b) { return a.second > b.second; });
    for (const auto& [category, sum] : sums) {
        std::cout << category << " " << sum;
        if (limits.count(category) && sum > limits[category]) {
            std::cout << " over by " << sum - limits[category];
        }
        std::cout << "\n";
    }
    std::cout << "total " << total(expenses) << "\n";
}
`,
  count: prog`
#include <iostream>
#include <sstream>
#include <string>

int main() {
    std::string line;
    int lines = 0;
    int words = 0;
    while (std::getline(std::cin, line)) {
        lines++;
        std::istringstream in(line);
        for (std::string word; in >> word;) words++;
    }

    std::cout << "lines " << lines << "\n";
    std::cout << "words " << words << "\n";
}
`,
  clean: prog`
#include <cctype>
#include <iostream>
#include <map>
#include <sstream>
#include <string>
#include <vector>

std::string clean(const std::string& word) {
    std::string kept;
    for (unsigned char c : word) {
        if (std::isalpha(c)) kept += static_cast<char>(std::tolower(c));
    }
    return kept;
}

std::vector<std::string> words_of(const std::string& line) {
    std::vector<std::string> words;
    std::istringstream in(line);
    for (std::string word; in >> word;) {
        word = clean(word);
        if (!word.empty()) words.push_back(word);
    }
    return words;
}

int main() {
    std::string line;
    int lines = 0;
    int words = 0;
    std::map<std::string, int> counts;
    while (std::getline(std::cin, line)) {
        lines++;
        for (const std::string& word : words_of(line)) {
            words++;
            counts[word]++;
        }
    }

    std::cout << "lines " << lines << "\n";
    std::cout << "words " << words << "\n";
    std::cout << "different " << counts.size() << "\n";
}
`,
  top: prog`
#include <algorithm>
#include <cctype>
#include <iostream>
#include <map>
#include <sstream>
#include <string>
#include <vector>

std::string clean(const std::string& word) {
    std::string kept;
    for (unsigned char c : word) {
        if (std::isalpha(c)) kept += static_cast<char>(std::tolower(c));
    }
    return kept;
}

std::vector<std::string> words_of(const std::string& line) {
    std::vector<std::string> words;
    std::istringstream in(line);
    for (std::string word; in >> word;) {
        word = clean(word);
        if (!word.empty()) words.push_back(word);
    }
    return words;
}

const size_t TOP = 3;

std::vector<std::string> most_used(std::map<std::string, int>& counts) {
    std::vector<std::string> names;
    for (const auto& [word, count] : counts) names.push_back(word);
    // The map is in alphabetical order, and a stable sort keeps it where counts are equal.
    std::stable_sort(names.begin(), names.end(), [&](const auto& a, const auto& b) { return counts[a] > counts[b]; });
    if (names.size() > TOP) names.resize(TOP);
    return names;
}

int main() {
    std::string line;
    int lines = 0;
    int words = 0;
    std::map<std::string, int> counts;
    while (std::getline(std::cin, line)) {
        lines++;
        for (const std::string& word : words_of(line)) {
            words++;
            counts[word]++;
        }
    }

    std::cout << "lines " << lines << "\n";
    std::cout << "words " << words << "\n";
    std::cout << "different " << counts.size() << "\n";
    for (const std::string& word : most_used(counts)) {
        std::cout << word << " " << counts[word] << "\n";
    }
}
`,
  ignore: prog`
#include <algorithm>
#include <cctype>
#include <iostream>
#include <map>
#include <set>
#include <sstream>
#include <string>
#include <vector>

std::string clean(const std::string& word) {
    std::string kept;
    for (unsigned char c : word) {
        if (std::isalpha(c)) kept += static_cast<char>(std::tolower(c));
    }
    return kept;
}

std::vector<std::string> words_of(const std::string& line) {
    std::vector<std::string> words;
    std::istringstream in(line);
    for (std::string word; in >> word;) {
        word = clean(word);
        if (!word.empty()) words.push_back(word);
    }
    return words;
}

const size_t TOP = 3;

std::vector<std::string> most_used(std::map<std::string, int>& counts, const std::set<std::string>& ignored) {
    std::vector<std::string> names;
    for (const auto& [word, count] : counts) {
        if (!ignored.count(word)) names.push_back(word);
    }
    // The map is in alphabetical order, and a stable sort keeps it where counts are equal.
    std::stable_sort(names.begin(), names.end(), [&](const auto& a, const auto& b) { return counts[a] > counts[b]; });
    if (names.size() > TOP) names.resize(TOP);
    return names;
}

int main() {
    std::string line;
    int lines = 0;
    int words = 0;
    std::map<std::string, int> counts;
    std::getline(std::cin, line);
    const std::vector<std::string> first = words_of(line);
    const std::set<std::string> ignored(first.begin(), first.end());
    while (std::getline(std::cin, line)) {
        lines++;
        for (const std::string& word : words_of(line)) {
            words++;
            counts[word]++;
        }
    }

    std::cout << "lines " << lines << "\n";
    std::cout << "words " << words << "\n";
    std::cout << "different " << counts.size() << "\n";
    for (const std::string& word : most_used(counts, ignored)) {
        std::cout << word << " " << counts[word] << "\n";
    }
}
`,
  where: prog`
#include <algorithm>
#include <cctype>
#include <iostream>
#include <map>
#include <set>
#include <sstream>
#include <string>
#include <vector>

std::string clean(const std::string& word) {
    std::string kept;
    for (unsigned char c : word) {
        if (std::isalpha(c)) kept += static_cast<char>(std::tolower(c));
    }
    return kept;
}

std::vector<std::string> words_of(const std::string& line) {
    std::vector<std::string> words;
    std::istringstream in(line);
    for (std::string word; in >> word;) {
        word = clean(word);
        if (!word.empty()) words.push_back(word);
    }
    return words;
}

const size_t TOP = 3;

std::vector<std::string> most_used(std::map<std::string, int>& counts, const std::set<std::string>& ignored) {
    std::vector<std::string> names;
    for (const auto& [word, count] : counts) {
        if (!ignored.count(word)) names.push_back(word);
    }
    // The map is in alphabetical order, and a stable sort keeps it where counts are equal.
    std::stable_sort(names.begin(), names.end(), [&](const auto& a, const auto& b) { return counts[a] > counts[b]; });
    if (names.size() > TOP) names.resize(TOP);
    return names;
}

int main() {
    std::string line;
    int lines = 0;
    int words = 0;
    std::map<std::string, int> counts;
    std::map<std::string, std::set<int>> found_on;
    std::getline(std::cin, line);
    const std::vector<std::string> first = words_of(line);
    const std::set<std::string> ignored(first.begin(), first.end());
    while (std::getline(std::cin, line)) {
        lines++;
        for (const std::string& word : words_of(line)) {
            words++;
            counts[word]++;
            found_on[word].insert(lines);
        }
    }

    std::cout << "lines " << lines << "\n";
    std::cout << "words " << words << "\n";
    std::cout << "different " << counts.size() << "\n";
    for (const std::string& word : most_used(counts, ignored)) {
        std::cout << word << " " << counts[word] << ":";
        for (int number : found_on[word]) std::cout << " " << number;
        std::cout << "\n";
    }
}
`,
  lengths: prog`
#include <algorithm>
#include <cctype>
#include <iostream>
#include <map>
#include <set>
#include <sstream>
#include <string>
#include <vector>

std::string clean(const std::string& word) {
    std::string kept;
    for (unsigned char c : word) {
        if (std::isalpha(c)) kept += static_cast<char>(std::tolower(c));
    }
    return kept;
}

std::vector<std::string> words_of(const std::string& line) {
    std::vector<std::string> words;
    std::istringstream in(line);
    for (std::string word; in >> word;) {
        word = clean(word);
        if (!word.empty()) words.push_back(word);
    }
    return words;
}

const size_t TOP = 3;

std::vector<std::string> most_used(std::map<std::string, int>& counts, const std::set<std::string>& ignored) {
    std::vector<std::string> names;
    for (const auto& [word, count] : counts) {
        if (!ignored.count(word)) names.push_back(word);
    }
    // The map is in alphabetical order, and a stable sort keeps it where counts are equal.
    std::stable_sort(names.begin(), names.end(), [&](const auto& a, const auto& b) { return counts[a] > counts[b]; });
    if (names.size() > TOP) names.resize(TOP);
    return names;
}

int main() {
    std::string line;
    int lines = 0;
    int words = 0;
    std::map<std::string, int> counts;
    std::map<std::string, std::set<int>> found_on;
    std::map<size_t, int> lengths;
    std::getline(std::cin, line);
    const std::vector<std::string> first = words_of(line);
    const std::set<std::string> ignored(first.begin(), first.end());
    while (std::getline(std::cin, line)) {
        lines++;
        for (const std::string& word : words_of(line)) {
            words++;
            counts[word]++;
            found_on[word].insert(lines);
            lengths[word.size()]++;
        }
    }

    std::cout << "lines " << lines << "\n";
    std::cout << "words " << words << "\n";
    std::cout << "different " << counts.size() << "\n";
    for (const std::string& word : most_used(counts, ignored)) {
        std::cout << word << " " << counts[word] << ":";
        for (int number : found_on[word]) std::cout << " " << number;
        std::cout << "\n";
    }
    for (const auto& [length, count] : lengths) {
        std::cout << length << " " << std::string(count, '#') << "\n";
    }
}
`,
  place: prog`
#include <iostream>
#include <string>
#include <vector>

int main() {
    int rows;
    std::cin >> rows;
    std::vector<std::string> grid(rows);
    int r = 0;
    int c = 0;
    for (int i = 0; i < rows; i++) {
        std::cin >> grid[i];
        size_t start = grid[i].find('@');
        if (start != std::string::npos) {
            r = i;
            c = static_cast<int>(start);
        }
    }
    std::cout << "at " << r + 1 << " " << c + 1 << "\n";
}
`,
  walk: prog`
#include <iostream>
#include <map>
#include <string>
#include <utility>
#include <vector>

const std::map<char, std::pair<int, int>> STEPS = {{'n', {-1, 0}}, {'e', {0, 1}}, {'s', {1, 0}}, {'w', {0, -1}}};

bool can_enter(const std::vector<std::string>& grid, int r, int c) {
    const int rows = static_cast<int>(grid.size());
    const int columns = static_cast<int>(grid[0].size());
    if (r < 0 || r == rows || c < 0 || c == columns) return false;
    return grid[r][c] != '#';
}

int main() {
    int rows;
    std::cin >> rows;
    std::vector<std::string> grid(rows);
    int r = 0;
    int c = 0;
    for (int i = 0; i < rows; i++) {
        std::cin >> grid[i];
        size_t start = grid[i].find('@');
        if (start != std::string::npos) {
            r = i;
            c = static_cast<int>(start);
        }
    }
    std::string moves;
    std::cin >> moves;
    for (char move : moves) {
        const auto [down, right] = STEPS.at(move);
        if (!can_enter(grid, r + down, c + right)) continue;
        r += down;
        c += right;
    }
    std::cout << "at " << r + 1 << " " << c + 1 << "\n";
}
`,
  coins: prog`
#include <iostream>
#include <map>
#include <string>
#include <utility>
#include <vector>

const std::map<char, std::pair<int, int>> STEPS = {{'n', {-1, 0}}, {'e', {0, 1}}, {'s', {1, 0}}, {'w', {0, -1}}};

bool can_enter(const std::vector<std::string>& grid, int r, int c) {
    const int rows = static_cast<int>(grid.size());
    const int columns = static_cast<int>(grid[0].size());
    if (r < 0 || r == rows || c < 0 || c == columns) return false;
    return grid[r][c] != '#';
}

int main() {
    int rows;
    std::cin >> rows;
    std::vector<std::string> grid(rows);
    int r = 0;
    int c = 0;
    for (int i = 0; i < rows; i++) {
        std::cin >> grid[i];
        size_t start = grid[i].find('@');
        if (start != std::string::npos) {
            r = i;
            c = static_cast<int>(start);
        }
    }
    std::string moves;
    std::cin >> moves;
    int coins = 0;
    for (char move : moves) {
        const auto [down, right] = STEPS.at(move);
        if (!can_enter(grid, r + down, c + right)) continue;
        r += down;
        c += right;
        if (grid[r][c] == 'o') coins++;
        grid[r][c] = '.';
    }
    std::cout << "at " << r + 1 << " " << c + 1 << "\n";
    std::cout << "coins " << coins << "\n";
}
`,
  door: prog`
#include <iostream>
#include <map>
#include <string>
#include <utility>
#include <vector>

const std::map<char, std::pair<int, int>> STEPS = {{'n', {-1, 0}}, {'e', {0, 1}}, {'s', {1, 0}}, {'w', {0, -1}}};

bool can_enter(const std::vector<std::string>& grid, int r, int c, bool has_key) {
    const int rows = static_cast<int>(grid.size());
    const int columns = static_cast<int>(grid[0].size());
    if (r < 0 || r == rows || c < 0 || c == columns) return false;
    if (grid[r][c] == 'D') return has_key;
    return grid[r][c] != '#';
}

int main() {
    int rows;
    std::cin >> rows;
    std::vector<std::string> grid(rows);
    int r = 0;
    int c = 0;
    for (int i = 0; i < rows; i++) {
        std::cin >> grid[i];
        size_t start = grid[i].find('@');
        if (start != std::string::npos) {
            r = i;
            c = static_cast<int>(start);
        }
    }
    std::string moves;
    std::cin >> moves;
    int coins = 0;
    bool has_key = false;
    for (char move : moves) {
        const auto [down, right] = STEPS.at(move);
        if (!can_enter(grid, r + down, c + right, has_key)) continue;
        r += down;
        c += right;
        if (grid[r][c] == 'o') coins++;
        if (grid[r][c] == 'k') has_key = true;
        grid[r][c] = '.';
    }
    std::cout << "at " << r + 1 << " " << c + 1 << "\n";
    std::cout << "coins " << coins << "\n";
}
`,
  lamp: prog`
#include <iostream>
#include <map>
#include <string>
#include <utility>
#include <vector>

const std::map<char, std::pair<int, int>> STEPS = {{'n', {-1, 0}}, {'e', {0, 1}}, {'s', {1, 0}}, {'w', {0, -1}}};

bool can_enter(const std::vector<std::string>& grid, int r, int c, bool has_key) {
    const int rows = static_cast<int>(grid.size());
    const int columns = static_cast<int>(grid[0].size());
    if (r < 0 || r == rows || c < 0 || c == columns) return false;
    if (grid[r][c] == 'D') return has_key;
    return grid[r][c] != '#';
}

int main() {
    int rows;
    std::cin >> rows;
    std::vector<std::string> grid(rows);
    int r = 0;
    int c = 0;
    for (int i = 0; i < rows; i++) {
        std::cin >> grid[i];
        size_t start = grid[i].find('@');
        if (start != std::string::npos) {
            r = i;
            c = static_cast<int>(start);
        }
    }
    std::string moves;
    std::cin >> moves;
    int oil;
    std::cin >> oil;
    int coins = 0;
    bool has_key = false;
    int steps = 0;
    std::string end = "inside";
    for (char move : moves) {
        const auto [down, right] = STEPS.at(move);
        if (!can_enter(grid, r + down, c + right, has_key)) continue;
        r += down;
        c += right;
        steps++;
        if (grid[r][c] == 'o') coins++;
        if (grid[r][c] == 'k') has_key = true;
        if (grid[r][c] == 'X') {
            end = "out";
            break;
        }
        grid[r][c] = '.';
        if (steps == oil) {
            end = "dark";
            break;
        }
    }
    std::cout << "at " << r + 1 << " " << c + 1 << "\n";
    std::cout << "coins " << coins << "\n";
    std::cout << end << ", steps " << steps << "\n";
}
`,
  draw: prog`
#include <iostream>
#include <map>
#include <string>
#include <utility>
#include <vector>

const std::map<char, std::pair<int, int>> STEPS = {{'n', {-1, 0}}, {'e', {0, 1}}, {'s', {1, 0}}, {'w', {0, -1}}};

bool can_enter(const std::vector<std::string>& grid, int r, int c, bool has_key) {
    const int rows = static_cast<int>(grid.size());
    const int columns = static_cast<int>(grid[0].size());
    if (r < 0 || r == rows || c < 0 || c == columns) return false;
    if (grid[r][c] == 'D') return has_key;
    return grid[r][c] != '#';
}

int main() {
    int rows;
    std::cin >> rows;
    std::vector<std::string> grid(rows);
    int r = 0;
    int c = 0;
    for (int i = 0; i < rows; i++) {
        std::cin >> grid[i];
        size_t start = grid[i].find('@');
        if (start != std::string::npos) {
            r = i;
            c = static_cast<int>(start);
        }
    }
    std::string moves;
    std::cin >> moves;
    int oil;
    std::cin >> oil;
    grid[r][c] = '.';
    int coins = 0;
    bool has_key = false;
    int steps = 0;
    std::string end = "inside";
    for (char move : moves) {
        const auto [down, right] = STEPS.at(move);
        if (!can_enter(grid, r + down, c + right, has_key)) continue;
        r += down;
        c += right;
        steps++;
        if (grid[r][c] == 'o') coins++;
        if (grid[r][c] == 'k') has_key = true;
        if (grid[r][c] == 'X') {
            end = "out";
            break;
        }
        grid[r][c] = '.';
        if (steps == oil) {
            end = "dark";
            break;
        }
    }
    std::cout << "at " << r + 1 << " " << c + 1 << "\n";
    std::cout << "coins " << coins << "\n";
    std::cout << end << ", steps " << steps << "\n";
    grid[r][c] = '@';
    for (const std::string& row : grid) std::cout << row << "\n";
}
`,
}
export default solutions
