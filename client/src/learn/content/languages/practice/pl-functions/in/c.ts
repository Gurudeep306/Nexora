import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'c',
  tasks: {
    knob: {
      starter: prog`
#include <stdio.h>

int clamp(int x, int low, int high) {
    return x;   // not always
}

int main(void) {
    // This part reads x, low and high.
    int x, low, high;
    if (scanf("%d %d %d", &x, &low, &high) != 3) return 1;

    printf("%d\n", clamp(x, low, high));
    return 0;
}
`,
      idiom: 'C has no ready-made one for whole numbers, so many programs keep this small function.',
    },
    milestones: {
      starter: prog`
#include <stdio.h>

int distance(int x, int y) {
    return 0;   // your code here
}

int main(void) {
    // This part reads a, b and c.
    int a, b, c;
    if (scanf("%d %d %d", &a, &b, &c) != 3) return 1;

    printf("%d\n", distance(a, b));
    return 0;
}
`,
      idiom: '`abs(a - b)` from `<stdlib.h>` does the same.',
    },
    primes: {
      starter: prog`
#include <stdbool.h>
#include <stdio.h>

bool is_prime(int k) {
    return true;   // your code here
}

int main(void) {
    // This part reads n.
    int n;
    if (scanf("%d", &n) != 1) return 1;

    // your code here
    printf("%d\n", n);
    return 0;
}
`,
      idiom: 'It is enough to try while `d * d <= k`. For a million that is 1,000 steps, not a million.',
    },
    'day-number': {
      starter: prog`
#include <stdbool.h>
#include <stdio.h>

int days_in(int month, int year) {
    return 30;   // your code here
}

int main(void) {
    // This part reads day, month and year.
    int day, month, year;
    if (scanf("%d %d %d", &day, &month, &year) != 3) return 1;

    // your code here
    printf("%d\n", day + days_in(month, year));
    return 0;
}
`,
      idiom: 'Small functions can be tried one by one. That makes the hard part easy to check.',
    },
  },
}
export default pack
