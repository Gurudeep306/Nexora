import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  doubling: prog`
#include <iostream>

int main() {
    int goal;
    std::cin >> goal;
    int money = 1;
    int days = 0;
    while (money < goal) {
        money *= 2;
        days++;
    }
    std::cout << days << "\n";
}
`,
  table: prog`
#include <iostream>

int main() {
    int n;
    std::cin >> n;
    for (int i = 1; i <= 5; i++) {
        std::cout << n * i << "\n";
    }
}
`,
  above: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> temps;
    for (int x; std::cin >> x; ) temps.push_back(x);
    for (int t : temps) {
        if (t > 30) std::cout << t << "\n";
    }
}
`,
  'first-negative': prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> xs;
    for (int x; std::cin >> x; ) xs.push_back(x);
    int at = -1;
    for (int i = 0; i < (int)xs.size(); i++) {
        if (xs[i] < 0) {
            at = i;
            break;
        }
    }
    if (at >= 0) std::cout << at << "\n";
    else std::cout << "none\n";
}
`,
  streak: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> days;
    for (int x; std::cin >> x; ) days.push_back(x);
    int now = 0;
    int best = 0;
    for (int d : days) {
        if (d == 1) now++;
        else now = 0;
        if (now > best) best = now;
    }
    std::cout << best << "\n";
}
`,
}
export default solutions
