import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  hills: prog`
#include <iostream>
#include <vector>

int main() {
    // This part reads road.
    std::vector<int> road;
    for (int x; std::cin >> x; ) road.push_back(x);

    int hills = 0;
    for (int i = 1; i + 1 < (int)road.size(); i++) {
        if (road[i] > road[i - 1] && road[i] > road[i + 1]) {
            hills++;
        }
    }
    std::cout << hills << "\n";
}
`,
  'slot-in': prog`
#include <iostream>
#include <vector>

int main() {
    // This part reads child and line.
    int child;
    std::cin >> child;
    std::vector<int> line;
    for (int x; std::cin >> x; ) line.push_back(x);

    int at = 0;
    while (at < (int)line.size() && line[at] <= child) {
        at++;
    }
    line.insert(line.begin() + at, child);
    for (int height : line) std::cout << height << " ";
    std::cout << "\n";
}
`,
  counter: prog`
#include <iostream>
#include <vector>

int main() {
    // This part reads digits.
    std::vector<int> digits;
    for (int x; std::cin >> x; ) digits.push_back(x);

    int i = (int)digits.size() - 1;
    while (i >= 0 && digits[i] == 9) {
        digits[i] = 0;
        i--;
    }
    if (i >= 0) {
        digits[i]++;
    } else {
        digits.insert(digits.begin(), 1);
    }
    for (int digit : digits) std::cout << digit << " ";
    std::cout << "\n";
}
`,
  'fair-cut': prog`
#include <iostream>
#include <vector>

int main() {
    // This part reads pieces.
    std::vector<int> pieces;
    for (int x; std::cin >> x; ) pieces.push_back(x);

    int total = 0;
    for (int piece : pieces) {
        total += piece;
    }
    int left = 0, cut = 0;
    for (int i = 0; i < (int)pieces.size() && cut == 0; i++) {
        left += pieces[i];
        if (left == total - left) {
            cut = i + 1;
        }
    }
    if (cut > 0) std::cout << cut << "\n";
    else std::cout << "none\n";
}
`,
}
export default solutions
