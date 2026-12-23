import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/cpp'

/** Wrong programs with a reply of their own (pages.ts, `slips`). Only the checker reads them. */
const slips: PackSlips = {
  thrice: {
    dropped: prog`
#include <iostream>

int grow(int n) {
    return n + 10;
}

int main() {
    int x;
    std::cin >> x;
    grow(x);
    grow(x);
    grow(x);
    std::cout << x << "\n";
}
`,
    once: prog`
#include <iostream>

int grow(int n) {
    return n + 10;
}

int main() {
    int x;
    std::cin >> x;
    x = grow(x);
    grow(x);
    grow(x);
    std::cout << x << "\n";
}
`,
    twice: swap(solutions.thrice, ['    x = grow(x);\n    x = grow(x);\n    x = grow(x);', '    x = grow(x);\n    x = grow(x);']),
  },
  swap: {
    'second-twice': prog`
#include <iostream>

void swap_them(int& p, int& q) {
    p = q;
    q = p;
}

int main() {
    int a, b;
    std::cin >> a >> b;
    swap_them(a, b);
    std::cout << a << " " << b << "\n";
}
`,
    'first-twice': prog`
#include <iostream>

void swap_them(int& p, int& q) {
    q = p;
    p = q;
}

int main() {
    int a, b;
    std::cin >> a >> b;
    swap_them(a, b);
    std::cout << a << " " << b << "\n";
}
`,
    unchanged: swap(solutions.swap, ['int& p, int& q', 'int p, int q']),
  },
  raise: {
    copies: prog`
#include <iostream>
#include <vector>

void raise_all(std::vector<int> xs, int k) {
    for (int& x : xs) x += k;
}

int main() {
    int k, x;
    std::cin >> k;
    std::vector<int> xs;
    while (std::cin >> x) xs.push_back(x);
    raise_all(xs, k);
    for (std::size_t i = 0; i < xs.size(); i++) std::cout << (i ? " " : "") << xs[i];
    std::cout << "\n";
}
`,
    sets: prog`
#include <iostream>
#include <vector>

void raise_all(std::vector<int>& xs, int k) {
    for (int& x : xs) x = k;
}

int main() {
    int k, x;
    std::cin >> k;
    std::vector<int> xs;
    while (std::cin >> x) xs.push_back(x);
    raise_all(xs, k);
    for (std::size_t i = 0; i < xs.size(); i++) std::cout << (i ? " " : "") << xs[i];
    std::cout << "\n";
}
`,
    'at-the-end': swap(solutions.raise, ['for (int& x : xs) x += k;', 'xs.push_back(k);']),
    'not-last': swap(solutions.raise, ['for (int& x : xs) x += k;', 'for (std::size_t i = 0; i + 1 < xs.size(); i++) xs[i] += k;']),
  },
  middle: {
    sorted: prog`
#include <algorithm>
#include <iostream>
#include <vector>

int middle(std::vector<int>& xs) {
    std::sort(xs.begin(), xs.end());
    return xs[xs.size() / 2];
}

int main() {
    std::vector<int> xs;
    int x;
    while (std::cin >> x) xs.push_back(x);
    std::cout << middle(xs) << "\n";
    for (std::size_t i = 0; i < xs.size(); i++) std::cout << (i ? " " : "") << xs[i];
    std::cout << "\n";
}
`,
    unsorted: prog`
#include <algorithm>
#include <iostream>
#include <vector>

int middle(std::vector<int> own) {
    return own[own.size() / 2];
}

int main() {
    std::vector<int> xs;
    int x;
    while (std::cin >> x) xs.push_back(x);
    std::cout << middle(xs) << "\n";
    for (std::size_t i = 0; i < xs.size(); i++) std::cout << (i ? " " : "") << xs[i];
    std::cout << "\n";
}
`,
  },
  cheer: {
    same: prog`
#include <iostream>
#include <string>

std::string shout(std::string s) {
    return s + "!";
}

int main() {
    std::string word;
    int n;
    std::cin >> word >> n;
    for (int i = 0; i < n; i++) shout(word);
    std::cout << word << "\n";
}
`,
    one: prog`
#include <iostream>
#include <string>

std::string shout(std::string s) {
    return s + "!";
}

int main() {
    std::string word;
    int n;
    std::cin >> word >> n;
    word = shout(word);
    std::cout << word << "\n";
}
`,
    'one-more': swap(solutions.cheer, ['i < n', 'i <= n']),
  },
}
export default slips
