import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'c',
  tasks: {
    'two-ways': {
      starter: prog`
#include <stdio.h>

int twice(int n) { return n * 2; }

int square(int n) { return n * n; }

void show_all(const int *xs, int n, int (*f)(int)) {
    // your code here
}

int main(void) {
    // This part reads xs.
    int xs[100];
    int n = 0;
    while (n < 100 && scanf("%d", &xs[n]) == 1) n++;

    show_all(xs, n, twice);
    // and once more, with square
    return 0;
}
`,
      idiom: '`int (*f)(int)` reads: f points to a function that takes an int and gives one back.',
    },
    'two-counters': {
      starter: prog`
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
    for (int i = 0; i < n; i++) {
        printf("%d\n", next(&one));
    }
    // everybody asks the same counter
    return 0;
}
`,
      idiom: 'The memory sits in a struct, and the function gets its address: a closure made by hand.',
    },
    'first-above': {
      starter: prog`
#include <stdbool.h>
#include <stdio.h>

struct above { int limit; };

bool passes(struct above test, int x) { return true; } // your code here

void find_first(const int *xs, int n, struct above test) {
    // your code here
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
      idiom: 'C has no closures. What the function should know travels along in a struct.',
    },
    recipe: {
      starter: prog`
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

    // your code here: int (*recipe[100])(int); is a list of 100 functions
    printf("%d\n", square(twice(add_three(x))));
    return 0;
}
`,
      idiom: '`int (*all[])(int) = {add_three, twice, square};` makes the choice a look-up: `all[step - 1]`.',
    },
  },
}
export default pack
