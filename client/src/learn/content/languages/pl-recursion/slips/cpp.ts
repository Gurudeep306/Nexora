import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/** Wrong programs with a reply of their own (pages.ts, `slips`). Only the checker reads them. */
const slips: PackSlips = {
  power: {
    'one-b': prog`
#include <iostream>

int power(int b, int e) {
    if (e == 0) return 1;
    return b;
}

int main() {
    int b, e;
    std::cin >> b >> e;
    std::cout << power(b, e) << "\n";
}
`,
    adds: prog`
#include <iostream>

int power(int b, int e) {
    if (e == 0) return 1;
    return b + power(b, e - 1);
}

int main() {
    int b, e;
    std::cin >> b >> e;
    std::cout << power(b, e) << "\n";
}
`,
  },
  digits: {
    ones: prog`
#include <iostream>

int digits(int n) {
    if (n < 10) return 1;
    return digits(n / 10);
}

int main() {
    int n;
    std::cin >> n;
    std::cout << digits(n) << "\n";
}
`,
    'digit-values': prog`
#include <iostream>

int digits(int n) {
    if (n < 10) return 1;
    return n % 10 + digits(n / 10);
}

int main() {
    int n;
    std::cin >> n;
    std::cout << digits(n) << "\n";
}
`,
  },
  there: {
    'way-down': prog`
#include <iostream>

void there_and_back(int n) {
    std::cout << n << "\n";
    if (n == 1) return;
    there_and_back(n - 1);
}

int main() {
    int n;
    std::cin >> n;
    there_and_back(n);
}
`,
    'ones-twice': prog`
#include <iostream>

void there_and_back(int n) {
    if (n == 0) return;
    std::cout << n << "\n";
    there_and_back(n - 1);
    std::cout << n << "\n";
}

int main() {
    int n;
    std::cin >> n;
    there_and_back(n);
}
`,
  },
  climb: {
    'one-way': prog`
#include <iostream>

int climb(int n) {
    if (n <= 1) return 1;
    return climb(n - 1);
}

int main() {
    int n;
    std::cin >> n;
    std::cout << climb(n) << "\n";
}
`,
    'none-left': prog`
#include <iostream>

int climb(int n) {
    if (n <= 1) return n;
    return climb(n - 1) + climb(n - 2);
}

int main() {
    int n;
    std::cin >> n;
    std::cout << climb(n) << "\n";
}
`,
  },
  loop: {
    'only-n': prog`
#include <iostream>

// if n is 0: 0, else n + up_to(n - 1)
long long up_to(long long n) {
    long long total = 0;
    total += n;
    return total;
}

int main() {
    long long n;
    std::cin >> n;
    std::cout << up_to(n) << "\n";
}
`,
    'before-n': prog`
#include <iostream>

// if n is 0: 0, else n + up_to(n - 1)
long long up_to(long long n) {
    long long total = 0;
    for (long long k = 1; k < n; k++) total += k;
    return total;
}

int main() {
    long long n;
    std::cin >> n;
    std::cout << up_to(n) << "\n";
}
`,
  },
}
export default slips
