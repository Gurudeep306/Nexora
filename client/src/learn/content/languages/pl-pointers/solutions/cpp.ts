import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  split: prog`
#include <iostream>

void split(int total, int* hours, int* minutes) {
    *hours = total / 60;
    *minutes = total % 60;
}

int main() {
    int total, h = 0, m = 0;
    if (!(std::cin >> total)) return 1;
    split(total, &h, &m);
    std::cout << h << " " << m << "\n";
}
`,
  largest: prog`
#include <iostream>

int* largest(int* a, int n) {
    int* best = a;
    for (int* p = a; p != a + n; p++) {
        if (*p > *best) best = p;
    }
    return best;
}

int main() {
    int a[100], n = 0;
    while (n < 100 && std::cin >> a[n]) n++;
    if (n == 0) return 1;
    int* p = largest(a, n);
    std::cout << *p << " at " << p - a << "\n";
}
`,
  negative: prog`
#include <iostream>

int* first_negative(int* a, int n) {
    for (int* p = a; p != a + n; p++) {
        if (*p < 0) return p;
    }
    return nullptr;
}

int main() {
    int a[100], n = 0;
    while (n < 100 && std::cin >> a[n]) n++;
    int* p = first_negative(a, n);
    if (p == nullptr) std::cout << "none\n";
    else std::cout << *p << " at " << p - a << "\n";
}
`,
  later: prog`
#include <iomanip>
#include <iostream>

struct Time { int h, m; };

void add_minutes(Time* t, int add) {
    int all = t->h * 60 + t->m + add;
    t->m = all % 60;
    t->h = all / 60 % 24;
}

int main() {
    Time t{};
    int add;
    if (!(std::cin >> t.h >> t.m >> add)) return 1;
    add_minutes(&t, add);
    std::cout << std::setfill('0') << std::setw(2) << t.h << ":" << std::setw(2) << t.m << "\n";
}
`,
  take: prog`
#include <cctype>
#include <iostream>
#include <string>

int take(const char** s) {
    int n = 0;
    while (std::isdigit((unsigned char)**s)) {
        n = n * 10 + (**s - '0');
        (*s)++;
    }
    return n;
}

int main() {
    std::string text;
    if (!(std::cin >> text)) return 1;
    const char* s = text.c_str();
    int sum = 0;
    for (int i = 0; i < 100 && *s != '\0'; i++) {
        sum += take(&s);
        if (*s == '+') s++;
    }
    std::cout << sum << "\n";
}
`,
}
export default solutions
