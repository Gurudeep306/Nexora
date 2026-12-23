import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  balanced: prog`
#include <iostream>
#include <stack>
#include <string>

bool balanced(const std::string& text) {
    std::stack<char> open;
    for (char c : text) {
        if (c == '(' || c == '[' || c == '{') open.push(c);
        if (c == ')' || c == ']' || c == '}') {
            if (open.empty()) return false;
            char o = open.top();
            open.pop();
            if (c == ')' && o != '(') return false;
            if (c == ']' && o != '[') return false;
            if (c == '}' && o != '{') return false;
        }
    }
    return open.empty();
}

int main() {
    std::string text;
    std::getline(std::cin, text);
    std::cout << (balanced(text) ? "yes" : "no") << "\n";
}
`,
  'last-one': prog`
#include <iostream>
#include <queue>

int main() {
    int n, k;
    std::cin >> n >> k;
    std::queue<int> circle;
    for (int i = 1; i <= n; i++) circle.push(i);
    while (circle.size() > 1) {
        for (int i = 0; i < k - 1; i++) {
            circle.push(circle.front());
            circle.pop();
        }
        circle.pop();
    }
    std::cout << circle.front() << "\n";
}
`,
  doctor: prog`
#include <iostream>
#include <queue>

int main() {
    std::priority_queue<int> waiting;
    for (int x; std::cin >> x; ) {
        if (x > 0) {
            waiting.push(x);
        } else if (waiting.empty()) {
            std::cout << "nobody\n";
        } else {
            std::cout << waiting.top() << "\n";
            waiting.pop();
        }
    }
}
`,
  kth: prog`
#include <functional>
#include <iostream>
#include <queue>
#include <vector>

int main() {
    size_t k;
    std::cin >> k;
    std::priority_queue<int, std::vector<int>, std::greater<int>> best;
    for (int x; std::cin >> x; ) {
        best.push(x);
        if (best.size() > k) best.pop();
    }
    std::cout << best.top() << "\n";
}
`,
}
export default solutions
