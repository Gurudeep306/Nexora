import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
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
  total: prog`
#include <iostream>

long long total(int n) {
    long long sum = 0;
    for (int i = 1; i <= n; i++) sum += i;
    return sum;
}

int main() {
    int n;
    std::cin >> n;
    std::cout << total(n) << "\n";
}
`,
}
export default solutions
