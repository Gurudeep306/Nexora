import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  fraction: {
    'not-reduced': prog`
#include <iostream>
#include <numeric>

struct Fraction {
    int top, bottom;
};

Fraction operator+(const Fraction& a, const Fraction& b) {
    int top = a.top * b.bottom + b.top * a.bottom;
    int bottom = a.bottom * b.bottom;
    return {top, bottom};
}

int main() {
    Fraction a, b;
    std::cin >> a.top >> a.bottom >> b.top >> b.bottom;
    Fraction c = a + b;
    std::cout << c.top << "/" << c.bottom << "\n";
}
`,
    'top-and-bottom': prog`
#include <iostream>
#include <numeric>

struct Fraction {
    int top, bottom;
};

Fraction operator+(const Fraction& a, const Fraction& b) {
    int top = a.top + b.top;
    int bottom = a.bottom + b.bottom;
    int g = std::gcd(top, bottom);
    return {top / g, bottom / g};
}

int main() {
    Fraction a, b;
    std::cin >> a.top >> a.bottom >> b.top >> b.bottom;
    Fraction c = a + b;
    std::cout << c.top << "/" << c.bottom << "\n";
}
`,
  },
  opening: {
    'no-zero': prog`
#include <iostream>

struct Time {
    int h, m;
};

std::ostream& operator<<(std::ostream& out, const Time& t) {
    out << t.h << ":" << t.m;
    return out;
}

int main() {
    Time open, close;
    std::cin >> open.h >> open.m >> close.h >> close.m;
    std::cout << open << " - " << close << "\n";
}
`,
    'own-newline': prog`
#include <iostream>

struct Time {
    int h, m;
};

std::ostream& operator<<(std::ostream& out, const Time& t) {
    out << t.h << ":" << (t.m < 10 ? "0" : "") << t.m << "\n";
    return out;
}

int main() {
    Time open, close;
    std::cin >> open.h >> open.m >> close.h >> close.m;
    std::cout << open << " - " << close << "\n";
}
`,
  },
  newest: {
    'as-text': prog`
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> all;
    for (std::string v; std::cin >> v; ) all.push_back(v);
    std::cout << *std::max_element(all.begin(), all.end()) << "\n";
}
`,
    oldest: prog`
#include <algorithm>
#include <compare>
#include <iostream>
#include <vector>

struct Version {
    int major, minor, patch;
    auto operator<=>(const Version&) const = default;
};

int main() {
    std::vector<Version> all;
    char dot;
    for (Version v; std::cin >> v.major >> dot >> v.minor >> dot >> v.patch; ) all.push_back(v);
    Version best = *std::min_element(all.begin(), all.end());
    std::cout << best.major << "." << best.minor << "." << best.patch << "\n";
}
`,
  },
  'from-the-end': {
    mirrored: prog`
#include <iostream>
#include <vector>

class Line {
public:
    explicit Line(std::vector<int> items) : v(items) {}
    int& operator[](int i) {
        if (i < 0) i = -i % (int)v.size();
        return v[i];
    }
private:
    std::vector<int> v;
};

int main() {
    int n;
    std::cin >> n;
    std::vector<int> items(n);
    for (int& x : items) std::cin >> x;
    Line line(items);
    for (int i; std::cin >> i; ) {
        std::cout << line[i] << "\n";
    }
}
`,
    'first-for-all': prog`
#include <iostream>
#include <vector>

class Line {
public:
    explicit Line(std::vector<int> items) : v(items) {}
    int& operator[](int i) {
        if (i < 0) i = 0;
        return v[i];
    }
private:
    std::vector<int> v;
};

int main() {
    int n;
    std::cin >> n;
    std::vector<int> items(n);
    for (int& x : items) std::cin >> x;
    Line line(items);
    for (int i; std::cin >> i; ) {
        std::cout << line[i] << "\n";
    }
}
`,
  },
}
export default slips
