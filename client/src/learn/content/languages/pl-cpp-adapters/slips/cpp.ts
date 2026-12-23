import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  balanced: {
    'count-only': prog`
#include <iostream>
#include <stack>
#include <string>

bool balanced(const std::string& text) {
    int open = 0;
    for (char c : text) {
        if (c == '(' || c == '[' || c == '{') open++;
        if (c == ')' || c == ']' || c == '}') {
            if (open == 0) return false;
            open--;
        }
    }
    return open == 0;
}

int main() {
    std::string text;
    std::getline(std::cin, text);
    std::cout << (balanced(text) ? "yes" : "no") << "\n";
}
`,
    'left-open': prog`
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
    return true;
}

int main() {
    std::string text;
    std::getline(std::cin, text);
    std::cout << (balanced(text) ? "yes" : "no") << "\n";
}
`,
  },
  'last-one': {
    'k-times': prog`
#include <iostream>
#include <queue>

int main() {
    int n, k;
    std::cin >> n >> k;
    std::queue<int> circle;
    for (int i = 1; i <= n; i++) circle.push(i);
    while (circle.size() > 1) {
        for (int i = 0; i < k; i++) {
            circle.push(circle.front());
            circle.pop();
        }
        circle.pop();
    }
    std::cout << circle.front() << "\n";
}
`,
    restart: prog`
#include <iostream>
#include <queue>

int main() {
    int n, k;
    std::cin >> n >> k;
    std::queue<int> circle;
    for (int i = 1; i <= n; i++) circle.push(i);
    while (circle.size() > 1) {
        std::queue<int> left;
        int gone = (k - 1) % (int)circle.size();
        for (int i = 0; !circle.empty(); i++) {
            if (i != gone) left.push(circle.front());
            circle.pop();
        }
        circle = left;
    }
    std::cout << circle.front() << "\n";
}
`,
  },
  doctor: {
    fifo: prog`
#include <iostream>
#include <queue>

int main() {
    std::queue<int> waiting;
    for (int x; std::cin >> x; ) {
        if (x > 0) {
            waiting.push(x);
        } else if (waiting.empty()) {
            std::cout << "nobody\n";
        } else {
            std::cout << waiting.front() << "\n";
            waiting.pop();
        }
    }
}
`,
    'no-pop': prog`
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
        }
    }
}
`,
  },
  kth: {
    'max-heap': prog`
#include <functional>
#include <iostream>
#include <queue>
#include <vector>

int main() {
    size_t k;
    std::cin >> k;
    std::priority_queue<int> best;
    for (int x; std::cin >> x; ) {
        best.push(x);
        if (best.size() > k) best.pop();
    }
    std::cout << best.top() << "\n";
}
`,
    'too-few': prog`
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
        if (best.size() >= k && k > 1) best.pop();
    }
    std::cout << best.top() << "\n";
}
`,
  },
}
export default slips
