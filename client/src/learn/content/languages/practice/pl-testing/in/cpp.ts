import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'cpp',
  tasks: {
    'catch-them': {
      starter: prog`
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
        // your tests here
    };

    bool caught = false;
    for (const Test &test : tests) {
        if (price(version, test.age) != test.want) caught = true;
    }
    std::cout << (caught ? "caught" : "all tests pass") << "\n";
}
`,
      idiom: 'A list like this is a table of tests. A new case costs one line, and no new code.',
    },
    close: {
      starter: prog`
#include <iostream>

int main() {
    for (double want, got; std::cin >> want >> got; ) {
        std::cout << want << " " << got << "\n";    // your code here
    }
}
`,
      idiom: '`std::abs(want - got)` from `<cmath>` gives the distance.',
    },
    'should-fail': {
      starter: prog`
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
        // your code here
        std::cout << share(sweets, children) << ", wanted " << want << "\n";
    }
}
`,
      idiom: 'In Catch2 it is one line: `REQUIRE_THROWS_AS(share(5, 0), std::invalid_argument)`.',
    },
    culprit: {
      starter: prog`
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

    int culprit = works(1) ? n : 1;    // your code here

    if (asked > 10) {
        std::cout << "too many tests\n";
    } else {
        std::cout << culprit << "\n";
    }
}
`,
      idiom: 'Git does this for you: `git bisect` takes you to the middle again and again, until one change is left.',
    },
  },
}
export default pack
