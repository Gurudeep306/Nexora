import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  knob: prog`
#include <stdio.h>

int clamp(int x, int low, int high) {
    if (x < low) {
        return low;
    }
    if (x > high) {
        return high;
    }
    return x;
}

int main(void) {
    // This part reads x, low and high.
    int x, low, high;
    if (scanf("%d %d %d", &x, &low, &high) != 3) return 1;

    printf("%d\n", clamp(x, low, high));
    return 0;
}
`,
  milestones: prog`
#include <stdio.h>

int distance(int x, int y) {
    if (x > y) {
        return x - y;
    }
    return y - x;
}

int main(void) {
    // This part reads a, b and c.
    int a, b, c;
    if (scanf("%d %d %d", &a, &b, &c) != 3) return 1;

    printf("%d\n", distance(a, b) + distance(b, c));
    return 0;
}
`,
  primes: prog`
#include <stdbool.h>
#include <stdio.h>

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

int main(void) {
    // This part reads n.
    int n;
    if (scanf("%d", &n) != 1) return 1;

    int count = 0;
    for (int k = 1; k <= n; k++) {
        if (is_prime(k)) {
            count++;
        }
    }
    printf("%d\n", count);
    return 0;
}
`,
  'day-number': prog`
#include <stdbool.h>
#include <stdio.h>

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

int main(void) {
    // This part reads day, month and year.
    int day, month, year;
    if (scanf("%d %d %d", &day, &month, &year) != 3) return 1;

    int total = day;
    for (int m = 1; m < month; m++) {
        total += days_in(m, year);
    }
    printf("%d\n", total);
    return 0;
}
`,
}
export default solutions
