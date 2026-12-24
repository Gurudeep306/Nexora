import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/c'

const slips: PackSlips = {
  'two-ways': {
    same: swap(s['two-ways'], ['show_all(xs, n, square)', 'show_all(xs, n, twice)']),
    plain: swap(s['two-ways'], ['f(xs[i])', 'xs[i]']),
  },
  'two-counters': {
    shared: swap(s['two-counters'], ['next(&two)', 'next(&one)'], ['struct counter two = {0};\n', '']),
    fresh: prog`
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

    for (int i = 0; i < n; i++) {
        struct counter one = {0};
        printf("%d\n", next(&one));
    }
    return 0;
}
`,
  },
  'first-above': {
    last: prog`
#include <stdbool.h>
#include <stdio.h>

struct above { int limit; };

bool passes(struct above test, int x) { return x > test.limit; }

void find_first(const int *xs, int n, struct above test) {
    int found = -1;
    for (int i = 0; i < n; i++) {
        if (passes(test, xs[i])) {
            found = i;
        }
    }
    if (found >= 0) {
        printf("%d\n", xs[found]);
    } else {
        printf("none\n");
    }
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
    equal: swap(s['first-above'], ['x > test', 'x >= test']),
  },
  recipe: {
    fresh: swap(s.recipe, ['x = recipe[i](x);', 'result = recipe[i](x);'], ['int (*recipe', 'int result = x;\n    int (*recipe'], ['n", x)', 'n", result)']),
    backwards: swap(s.recipe, ['recipe[i](x)', 'recipe[n - 1 - i](x)']),
  },
}
export default slips
