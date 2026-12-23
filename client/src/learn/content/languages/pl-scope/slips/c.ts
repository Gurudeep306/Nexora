import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/** Wrong programs with a reply of their own (pages.ts, `slips`). Only the checker reads them. */
const slips: PackSlips = {
  marks: {
    keeps: prog`
#include <stdio.h>

int main(void) {
    int pupils;
    if (scanf("%d", &pupils) != 1) return 1;
    int sum = 0;
    for (int p = 0; p < pupils; p++) {
        for (int k = 0; k < 3; k++) {
            int mark;
            if (scanf("%d", &mark) != 1) return 1;
            sum += mark;
        }
        printf("%d\n", sum);
    }
    return 0;
}
`,
    last: prog`
#include <stdio.h>

int main(void) {
    int pupils;
    if (scanf("%d", &pupils) != 1) return 1;
    for (int p = 0; p < pupils; p++) {
        int sum = 0;
        for (int k = 0; k < 3; k++) {
            int mark;
            if (scanf("%d", &mark) != 1) return 1;
            sum = mark;
        }
        printf("%d\n", sum);
    }
    return 0;
}
`,
  },
  add: {
    last: prog`
#include <stdio.h>

int total = 0;

void add(int n) {
    // make the shared total grow by n
    total = n;
}

int main(void) {
    int n;
    while (scanf("%d", &n) == 1) add(n);
    printf("%d\n", total);
    return 0;
}
`,
    counts: prog`
#include <stdio.h>

int total = 0;

void add(int n) {
    total += 1;
}

int main(void) {
    int n;
    while (scanf("%d", &n) == 1) add(n);
    printf("%d\n", total);
    return 0;
}
`,
    own: prog`
#include <stdio.h>

int total = 0;

void add(int n) {
    int total = 0;
    total += n;
}

int main(void) {
    int n;
    while (scanf("%d", &n) == 1) add(n);
    printf("%d\n", total);
    return 0;
}
`,
  },
  best: {
    zero: prog`
#include <stdio.h>

int main(void) {
    int best = 0;
    int n;
    while (scanf("%d", &n) == 1) {
        int best = 0;
        if (n > best) best = n;
    }
    printf("%d\n", best);
    return 0;
}
`,
    last: prog`
#include <stdio.h>

int main(void) {
    int best = 0;
    int n;
    while (scanf("%d", &n) == 1) {
        best = n;
    }
    printf("%d\n", best);
    return 0;
}
`,
  },
  highest: {
    own: prog`
#include <stdio.h>

int highest(int n) {
    // hand back the largest n of all calls so far
    return n;
}

int main(void) {
    int n;
    while (scanf("%d", &n) == 1) printf("%d\n", highest(n));
    return 0;
}
`,
    late: prog`
#include <stdio.h>

int highest(int n) {
    static int top = 0;
    int before = top;
    if (n > top) top = n;
    return before;
}

int main(void) {
    int n;
    while (scanf("%d", &n) == 1) printf("%d\n", highest(n));
    return 0;
}
`,
  },
  limit: {
    fifty: prog`
#include <stdio.h>

int limit = 50;

int above(int speed, int allowed) {
    return speed > allowed ? speed - allowed : 0;
}

int main(void) {
    int speed, school;
    if (scanf("%d %d", &speed, &school) != 2) return 1;
    if (school == 1) {
        // in this room the limit is 30
        printf("%d\n", above(speed, limit));
    } else {
        printf("%d\n", above(speed, limit));
    }
    return 0;
}
`,
    everywhere: prog`
#include <stdio.h>

int limit = 30;

int above(int speed, int allowed) {
    return speed > allowed ? speed - allowed : 0;
}

int main(void) {
    int speed, school;
    if (scanf("%d %d", &speed, &school) != 2) return 1;
    if (school == 1) {
        printf("%d\n", above(speed, limit));
    } else {
        printf("%d\n", above(speed, limit));
    }
    return 0;
}
`,
  },
}
export default slips
