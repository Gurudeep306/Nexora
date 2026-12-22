import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'
import { main, NUMS } from '../in/cpp'

const solutions: PackSolutions = {
  groups: main(
    ['vector'],
    NUMS +
      prog`
    auto it = xs.begin();
    while (it != xs.end()) {
        int many = *it++;
        int sum = 0;
        for (int k = 0; k < many; k++) sum += *it++;
        std::cout << sum << "\n";
    }
`,
  ),
  winners: main(
    ['algorithm', 'string', 'utility', 'vector'],
    prog`
    int n;
    std::cin >> n;
    std::vector<std::pair<std::string, int>> rows(n);
    for (auto &row : rows) std::cin >> row.first;
    for (auto &row : rows) std::cin >> row.second;
    std::ranges::stable_sort(rows, [](const auto &a, const auto &b) { return a.second > b.second; });
    for (int i = 0; i < n; i++) std::cout << i + 1 << " " << rows[i].first << "\n";
`,
  ),
  sale: main(
    ['vector'],
    NUMS +
      prog`
    int total = 0;
    for (int price : xs) {
        if (price < 100) continue;
        std::cout << price - 10 << "\n";
        total += price - 10;
    }
    std::cout << "total " << total << "\n";
`,
  ),
  mirror: main(
    ['ranges', 'string'],
    prog`
    int n, k;
    std::cin >> n >> k;
    auto mirror = [](int x) {
        std::string s = std::to_string(x);
        return s == std::string(s.rbegin(), s.rend());
    };
    for (int x : std::views::iota(n + 1) | std::views::filter(mirror) | std::views::take(k)) {
        std::cout << x << "\n";
    }
`,
  ),
  turns: main(
    [],
    prog`
    int a, b;
    std::cin >> a >> b;
    auto first = steps(a);
    auto second = steps(b);
    while (true) {
        int x = first();
        int y = second();
        if (x == 0 && y == 0) break;
        if (x != 0) std::cout << x << "\n";
        if (y != 0) std::cout << y << "\n";
    }
`,
    prog`
// Each call hands out one number. 0 means: it is over.
auto steps(int start) {
    return [x = start]() mutable {
        int now = x;
        if (now <= 1) {
            x = 0;
        } else {
            x = now % 2 == 0 ? now / 2 : 3 * now + 1;
        }
        return now;
    };
}

`,
  ),
}
export default solutions
