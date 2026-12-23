import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'last-empty': prog`
#include <iostream>
#include <vector>

int main() {
    // This part reads customers.
    std::vector<int> customers;
    for (int x; std::cin >> x; ) customers.push_back(x);

    int hour = 0;
    int last = 0;
    for (int count : customers) {
        hour++;
        if (count == 0) {
            last = hour;
        }
    }
    std::cout << last << "\n";
}
`,
  cinema: prog`
#include <iostream>
#include <vector>

int inside = 0;

void enter() {
    inside++;
}

void leave() {
    inside--;
}

int main() {
    // This part reads moves.
    std::vector<int> moves;
    for (int x; std::cin >> x; ) moves.push_back(x);

    for (int move : moves) {
        if (move == 1) {
            enter();
        } else {
            leave();
        }
    }
    std::cout << inside << "\n";
}
`,
  'best-week': prog`
#include <iostream>
#include <vector>

int main() {
    // This part reads weeks and km.
    int weeks;
    std::cin >> weeks;
    std::vector<int> km;
    for (int x; std::cin >> x; ) km.push_back(x);

    int best = 0;
    int most = -1;
    for (int week = 0; week < weeks; week++) {
        int sum = 0;
        for (int day = 0; day < 4; day++) {
            sum += km[week * 4 + day];
        }
        if (sum > most) {
            most = sum;
            best = week + 1;
        }
    }
    std::cout << best << " " << most << "\n";
}
`,
  bell: prog`
#include <iostream>
#include <vector>

int last = -5;

bool ring(int now) {
    if (now - last < 5) {
        return false;
    }
    last = now;
    return true;
}

int main() {
    // This part reads presses.
    std::vector<int> presses;
    for (int x; std::cin >> x; ) presses.push_back(x);

    int rings = 0;
    for (int now : presses) {
        if (ring(now)) {
            rings++;
        }
    }
    std::cout << rings << "\n";
}
`,
}
export default solutions
