import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  knob: prog`
#include <iostream>

int clamp(int x, int low, int high) {
    if (x < low) {
        return low;
    }
    if (x > high) {
        return high;
    }
    return x;
}

int main() {
    // This part reads x, low and high.
    int x, low, high;
    std::cin >> x >> low >> high;

    std::cout << clamp(x, low, high) << "\n";
}
`,
  milestones: prog`
#include <iostream>

int distance(int x, int y) {
    if (x > y) {
        return x - y;
    }
    return y - x;
}

int main() {
    // This part reads a, b and c.
    int a, b, c;
    std::cin >> a >> b >> c;

    std::cout << distance(a, b) + distance(b, c) << "\n";
}
`,
  primes: prog`
#include <iostream>

bool is_prime(int k) {
    if (k < 2) {
        return false;
    }
    for (int d = 2; d < k; d++) {
        if (k % d == 0) {
            return false;
        }
    }
    return true;
}

int main() {
    // This part reads n.
    int n;
    std::cin >> n;

    int count = 0;
    for (int k = 1; k <= n; k++) {
        if (is_prime(k)) {
            count++;
        }
    }
    std::cout << count << "\n";
}
`,
  'day-number': prog`
#include <iostream>

bool is_leap(int year) {
    return (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
}

int days_in(int month, int year) {
    if (month == 2) {
        if (is_leap(year)) {
            return 29;
        }
        return 28;
    }
    if (month == 4 || month == 6 || month == 9 || month == 11) {
        return 30;
    }
    return 31;
}

int main() {
    // This part reads day, month and year.
    int day, month, year;
    std::cin >> day >> month >> year;

    int total = day;
    for (int m = 1; m < month; m++) {
        total += days_in(m, year);
    }
    std::cout << total << "\n";
}
`,
}
export default solutions
