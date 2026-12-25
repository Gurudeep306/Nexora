import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  fraction: prog`
#include <iostream>
#include <numeric>

struct Fraction {
    int top, bottom;
};

Fraction operator+(const Fraction& a, const Fraction& b) {
    int top = a.top * b.bottom + b.top * a.bottom;
    int bottom = a.bottom * b.bottom;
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
  opening: prog`
#include <iostream>

struct Time {
    int h, m;
};

std::ostream& operator<<(std::ostream& out, const Time& t) {
    out << t.h << ":" << (t.m < 10 ? "0" : "") << t.m;
    return out;
}

int main() {
    Time open, close;
    std::cin >> open.h >> open.m >> close.h >> close.m;
    std::cout << open << " - " << close << "\n";
}
`,
  newest: prog`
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
    Version best = *std::max_element(all.begin(), all.end());
    std::cout << best.major << "." << best.minor << "." << best.patch << "\n";
}
`,
  'from-the-end': prog`
#include <iostream>
#include <vector>

class Line {
public:
    explicit Line(std::vector<int> items) : v(items) {}
    int& operator[](int i) {
        if (i < 0) i += v.size();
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
}
export default solutions
