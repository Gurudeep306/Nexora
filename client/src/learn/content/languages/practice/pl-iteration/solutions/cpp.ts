import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  better: prog`
#include <iostream>
#include <vector>

int main() {
    // This part reads n, the old marks and the new ones.
    int n;
    std::cin >> n;
    std::vector<int> old(n), now(n);
    for (int &mark : old) std::cin >> mark;
    for (int &mark : now) std::cin >> mark;

    int count = 0, gained = 0;
    for (int i = 0; i < n; i++) {
        if (now[i] > old[i]) {
            count++;
            gained += now[i] - old[i];
        }
    }
    std::cout << count << " " << gained << "\n";
}
`,
  bicycle: prog`
#include <iostream>
#include <vector>

int main() {
    // This part reads price and money, day by day.
    int price;
    std::cin >> price;
    std::vector<int> money;
    for (int x; std::cin >> x; ) money.push_back(x);

    int saved = 0, day = 0;
    for (int i = 0; i < (int)money.size(); i++) {
        saved += money[i];
        if (saved >= price) {
            day = i + 1;
            break;
        }
    }
    if (day > 0) std::cout << day << "\n";
    else std::cout << "not yet\n";
}
`,
  'short-name': prog`
#include <iostream>
#include <sstream>
#include <string>

int main() {
    // This part reads the line name.
    std::string name;
    std::getline(std::cin, name);

    std::istringstream words(name);
    std::string result;
    for (std::string word; words >> word; ) {
        if (word[0] >= 'A' && word[0] <= 'Z') {
            result += word[0];
        }
    }
    std::cout << result << "\n";
}
`,
  'empty-shop': prog`
#include <algorithm>
#include <iostream>
#include <utility>
#include <vector>

int main() {
    // This part reads the visits: first is the time in, second the time out.
    int n;
    std::cin >> n;
    std::vector<std::pair<int, int>> visits(n);
    for (auto &[in, out] : visits) std::cin >> in >> out;

    std::ranges::sort(visits);
    int empty = 0;
    int latest = visits[0].second;
    for (const auto &[in, out] : visits) {
        if (in > latest) {
            empty += in - latest;
        }
        latest = std::max(latest, out);
    }
    std::cout << empty << "\n";
}
`,
}
export default solutions
