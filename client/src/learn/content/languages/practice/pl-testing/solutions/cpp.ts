import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'catch-them': prog`
#include <iostream>
#include <vector>

int price(int version, int age) {
    if (version == 2) return age <= 12 || age >= 60 ? 10 : 20;
    if (version == 3) return age < 12 || age > 60 ? 10 : 20;
    if (version == 4) return age < 11 || age >= 60 ? 10 : 20;
    if (version == 5) return age < 12 || age >= 59 ? 10 : 20;
    return age < 12 || age >= 60 ? 10 : 20;
}

struct Test {
    int age;
    int want;
};

int main() {
    int version;
    std::cin >> version;

    std::vector<Test> tests = {
        {5, 10}, {30, 20}, {75, 10},
        {11, 10}, {12, 20}, {59, 20}, {60, 10},
    };

    bool caught = false;
    for (const Test &test : tests) {
        if (price(version, test.age) != test.want) caught = true;
    }
    std::cout << (caught ? "caught" : "all tests pass") << "\n";
}
`,
  close: prog`
#include <iostream>

int main() {
    for (double want, got; std::cin >> want >> got; ) {
        double apart = want - got;
        if (apart < 0) {
            apart = -apart;
        }
        std::cout << (apart < 0.01 ? "ok" : "FAIL") << "\n";
    }
}
`,
  'should-fail': prog`
#include <iostream>
#include <stdexcept>
#include <string>

int share(int sweets, int children) {
    if (children == 0) throw std::invalid_argument("no children");
    return sweets / children;
}

int main() {
    int sweets, children;
    std::string want;
    while (std::cin >> sweets >> children >> want) {
        bool passed;
        try {
            int each = share(sweets, children);
            passed = want == std::to_string(each);
        } catch (const std::invalid_argument &) {
            passed = want == "error";
        }
        std::cout << (passed ? "ok" : "FAIL") << "\n";
    }
}
`,
  culprit: prog`
#include <iostream>

// This part plays the test. The culprit is secret: use only works().
int secret, asked = 0;
bool works(int i) {
    asked++;
    return i < secret;
}

int main() {
    int n;
    std::cin >> n >> secret;

    int from = 1, to = n;
    while (from < to) {
        int middle = (from + to) / 2;
        if (works(middle)) {
            from = middle + 1;
        } else {
            to = middle;
        }
    }
    int culprit = from;

    if (asked > 10) {
        std::cout << "too many tests\n";
    } else {
        std::cout << culprit << "\n";
    }
}
`,
}
export default solutions
