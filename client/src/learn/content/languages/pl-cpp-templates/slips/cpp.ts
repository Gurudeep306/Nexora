import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  largest: {
    'from-zero': prog`
#include <iostream>
#include <string>
#include <vector>

template <typename T>
T largest(const std::vector<T>& v) {
    T best{};
    for (const T& x : v)
        if (best < x) best = x;
    return best;
}

template <typename T>
std::vector<T> read_all() {
    std::vector<T> v;
    for (T x; std::cin >> x; ) v.push_back(x);
    return v;
}

int main() {
    std::string kind;
    std::cin >> kind;
    if (kind == "int") std::cout << largest(read_all<int>()) << "\n";
    if (kind == "double") std::cout << largest(read_all<double>()) << "\n";
    if (kind == "word") std::cout << largest(read_all<std::string>()) << "\n";
}
`,
    smallest: prog`
#include <iostream>
#include <string>
#include <vector>

template <typename T>
T largest(const std::vector<T>& v) {
    T best = v[0];
    for (const T& x : v)
        if (x < best) best = x;
    return best;
}

template <typename T>
std::vector<T> read_all() {
    std::vector<T> v;
    for (T x; std::cin >> x; ) v.push_back(x);
    return v;
}

int main() {
    std::string kind;
    std::cin >> kind;
    if (kind == "int") std::cout << largest(read_all<int>()) << "\n";
    if (kind == "double") std::cout << largest(read_all<double>()) << "\n";
    if (kind == "word") std::cout << largest(read_all<std::string>()) << "\n";
}
`,
  },
  recent: {
    'slot-order': prog`
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

template <typename T, int N>
class Last {
    T data[N];
    int count = 0;
public:
    void push(const T& x) {
        data[count % N] = x;
        count++;
    }
    std::vector<T> items() const {
        std::vector<T> out;
        for (int i = 0; i < std::min(count, N); i++) out.push_back(data[i]);
        return out;
    }
};

int main() {
    Last<std::string, 3> last;
    for (std::string s; std::cin >> s; ) last.push(s);
    std::string gap;
    for (const auto& s : last.items()) {
        std::cout << gap << s;
        gap = " ";
    }
    std::cout << "\n";
}
`,
    'first-ones': prog`
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

template <typename T, int N>
class Last {
    T data[N];
    int count = 0;
public:
    void push(const T& x) {
        if (count < N) data[count++] = x;
    }
    std::vector<T> items() const {
        std::vector<T> out;
        for (int i = std::max(0, count - N); i < count; i++) out.push_back(data[i % N]);
        return out;
    }
};

int main() {
    Last<std::string, 3> last;
    for (std::string s; std::cin >> s; ) last.push(s);
    std::string gap;
    for (const auto& s : last.items()) {
        std::cout << gap << s;
        gap = " ";
    }
    std::cout << "\n";
}
`,
  },
  twice: {
    glued: prog`
#include <concepts>
#include <iostream>
#include <string>

template <typename T>
concept Number = std::integral<T> || std::floating_point<T>;

template <typename T>
void twice(const T& x) {
    std::cout << x + x << "\n";
}

template <Number T>
void twice(const T& x) {
    std::cout << x * 2 << "\n";
}

int main() {
    std::string kind;
    std::cin >> kind;
    if (kind == "int") { int x; std::cin >> x; twice(x); }
    if (kind == "double") { double x; std::cin >> x; twice(x); }
    if (kind == "word") { std::string x; std::cin >> x; twice(x); }
}
`,
    'all-written': prog`
#include <concepts>
#include <iostream>
#include <string>

template <typename T>
concept Number = std::integral<T> || std::floating_point<T>;

template <typename T>
void twice(const T& x) {
    std::cout << x << " " << x << "\n";
}

int main() {
    std::string kind;
    std::cin >> kind;
    if (kind == "int") { int x; std::cin >> x; twice(x); }
    if (kind == "double") { double x; std::cin >> x; twice(x); }
    if (kind == "word") { std::string x; std::cin >> x; twice(x); }
}
`,
  },
  prime: {
    'one-too': prog`
#include <iostream>
#include <string>

constexpr bool prime(int n) {
    for (int d = 2; d * d <= n; d++)
        if (n % d == 0) return false;
    return true;
}
static_assert(prime(7) && !prime(9));

int main() {
    std::string gap;
    for (int n; std::cin >> n; ) {
        std::cout << gap << (prime(n) ? "yes" : "no");
        gap = " ";
    }
    std::cout << "\n";
}
`,
    squares: prog`
#include <iostream>
#include <string>

constexpr bool prime(int n) {
    if (n < 2) return false;
    for (int d = 2; d * d < n; d++)
        if (n % d == 0) return false;
    return true;
}

int main() {
    std::string gap;
    for (int n; std::cin >> n; ) {
        std::cout << gap << (prime(n) ? "yes" : "no");
        gap = " ";
    }
    std::cout << "\n";
}
`,
  },
}
export default slips
