import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  digits: prog`
#include <iostream>

int digit_sum(int n) {
    int total = 0;
    while (n > 0) {
        total += n % 10;
        n /= 10;
    }
    return total;
}

int main() {
    int count, n;
    std::cin >> count;
    while (count-- > 0 && std::cin >> n) std::cout << digit_sum(n) << "\n";
}
`,
  remember: prog`
#include <iostream>
#include <vector>

std::vector<std::vector<int>> held;

void remember(int number) {
    std::vector<int> page(1000, number);
    held.push_back(page);
    if (held.size() > 3) held.erase(held.begin());
}

int main() {
    int n, number;
    std::cin >> n;
    while (n-- > 0 && std::cin >> number) remember(number);
    for (const auto& page : held) std::cout << page[0] << " ";
    std::cout << "\n";
}
`,
  countdown: prog`
#include <iostream>
#include <vector>

std::vector<int> countdown(int n) {
    std::vector<int> xs(n);
    for (int i = 0; i < n; i++) xs[i] = n - i;
    return xs;
}

int main() {
    int n;
    std::cin >> n;
    for (int x : countdown(n)) std::cout << x << " ";
    std::cout << "\n";
}
`,
  raised: prog`
#include <iostream>
#include <vector>

std::vector<int> raised(const std::vector<int>& marks) {
    std::vector<int> fresh;
    for (int m : marks) fresh.push_back(m + 10);
    return fresh;
}

void show(const std::vector<int>& xs) {
    for (int x : xs) std::cout << x << " ";
    std::cout << "\n";
}

int main() {
    int n;
    std::cin >> n;
    std::vector<int> marks(n);
    for (int& m : marks) std::cin >> m;
    std::vector<int> fresh = raised(marks);
    show(marks);
    show(fresh);
}
`,
  fits: prog`
#include <iostream>

int main() {
    int stack, frame, calls;
    std::cin >> stack >> frame >> calls;
    int fit = stack / frame;
    std::cout << fit << "\n" << (calls <= fit ? "fits" : "too deep") << "\n";
}
`,
}
export default solutions
