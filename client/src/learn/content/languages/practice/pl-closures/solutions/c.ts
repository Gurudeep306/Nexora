import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'two-ways': prog`
#include <stdio.h>

int twice(int n) { return n * 2; }

int square(int n) { return n * n; }

void show_all(const int *xs, int n, int (*f)(int)) {
    for (int i = 0; i < n; i++) {
        printf("%d\n", f(xs[i]));
    }
}

int main(void) {
    // This part reads xs.
    int xs[100];
    int n = 0;
    while (n < 100 && scanf("%d", &xs[n]) == 1) n++;

    show_all(xs, n, twice);
    show_all(xs, n, square);
    return 0;
}
`,
  'two-counters': prog`
#include <stdio.h>

struct counter { int last; };

int next(struct counter *c) {
    c->last++;
    return c->last;
}

int main(void) {
    // This part reads people.
    int people[100];
    int n = 0;
    while (n < 100 && scanf("%d", &people[n]) == 1) n++;

    struct counter one = {0};
    struct counter two = {0};
    for (int i = 0; i < n; i++) {
        if (people[i] == 1) {
            printf("%d\n", next(&one));
        } else {
            printf("%d\n", next(&two));
        }
    }
    return 0;
}
`,
  'first-above': prog`
#include <stdbool.h>
#include <stdio.h>

struct above { int limit; };

bool passes(struct above test, int x) { return x > test.limit; }

void find_first(const int *xs, int n, struct above test) {
    for (int i = 0; i < n; i++) {
        if (passes(test, xs[i])) {
            printf("%d\n", xs[i]);
            return;
        }
    }
    printf("none\n");
}

int main(void) {
    // This part reads limit and xs.
    int limit;
    if (scanf("%d", &limit) != 1) return 1;
    int xs[100];
    int n = 0;
    while (n < 100 && scanf("%d", &xs[n]) == 1) n++;

    struct above test = {limit};
    find_first(xs, n, test);
    return 0;
}
`,
  recipe: prog`
#include <stdio.h>

int add_three(int n) { return n + 3; }

int twice(int n) { return n * 2; }

int square(int n) { return n * n; }

int main(void) {
    // This part reads x and steps.
    int x;
    if (scanf("%d", &x) != 1) return 1;
    int steps[100];
    int n = 0;
    while (n < 100 && scanf("%d", &steps[n]) == 1) n++;

    int (*recipe[100])(int);
    for (int i = 0; i < n; i++) {
        if (steps[i] == 1) {
            recipe[i] = add_three;
        } else if (steps[i] == 2) {
            recipe[i] = twice;
        } else {
            recipe[i] = square;
        }
    }
    for (int i = 0; i < n; i++) {
        x = recipe[i](x);
    }
    printf("%d\n", x);
    return 0;
}
`,
}
export default solutions
