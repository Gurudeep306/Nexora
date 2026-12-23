import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  add: prog`
#include <iostream>

int total = 0;

void add(int n) {
    total += n;
}

int main() {
    int n;
    while (std::cin >> n) add(n);
    std::cout << total << "\n";
}
`,
  best: prog`
#include <iostream>

int main() {
    int best = 0;
    int n;
    while (std::cin >> n) {
        if (n > best) best = n;
    }
    std::cout << best << "\n";
}
`,
  highest: prog`
#include <iostream>

int highest(int n) {
    static int top = 0;
    if (n > top) top = n;
    return top;
}

int main() {
    int n;
    while (std::cin >> n) std::cout << highest(n) << "\n";
}
`,
  marks: prog`
#include <iostream>

int main() {
    int pupils;
    std::cin >> pupils;
    for (int p = 0; p < pupils; p++) {
        int sum = 0;
        for (int k = 0; k < 3; k++) {
            int mark;
            std::cin >> mark;
            sum += mark;
        }
        std::cout << sum << "\n";
    }
}
`,
  limit: prog`
#include <iostream>

int limit = 50;

int above(int speed, int allowed) {
    return speed > allowed ? speed - allowed : 0;
}

int main() {
    int speed, school;
    std::cin >> speed >> school;
    if (school == 1) {
        int limit = 30;
        std::cout << above(speed, limit) << "\n";
    } else {
        std::cout << above(speed, limit) << "\n";
    }
    std::cout << limit << "\n";
}
`,
}
export default solutions
