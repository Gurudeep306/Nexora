import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'c',
  starter: prog`
#include <stdio.h>

int energy(int units) {
    return 0;
}

int main(void) {
    int units;
    if (scanf("%d", &units) != 1) return 1;

    printf("Energy: %d\n", energy(units));
    return 0;
}
`,
  idioms: {
    energy: 'With a `return` in every case, no `else` is needed.',
    total: 'Texts are compared with `strcmp`: 0 means they are the same.',
    late: 'Two lines are enough: the simplest case, and one month plus the rest.',
    offer: '`int (*first)(int)` is read as: `first` is a function from `int` to `int`.',
    tiles: 'A short function like this fits on one line: `return b == 0 ? a : tile(b, a % b);`.',
    repair: 'An array never brings its length along, so the function takes `n` too.',
  },
  tasks: {
    tiles: { starter: prog`
#include <stdio.h>

int main(void) {
    int w, h;
    if (scanf("%d %d", &w, &h) != 2) return 1;

    printf("%d %d\n", w, h);
    return 0;
}
` },
    repair: { starter: prog`
#include <stdio.h>

int main(void) {
    int readings[100], n = 0;
    while (n < 100 && scanf("%d", &readings[n]) == 1) n++;

    for (int i = 0; i < n; i++) printf(i ? " %d" : "%d", readings[i]);
    printf("\n");
    return 0;
}
` },
  },
  questions: {
    inner: { top: 'int twice(int n) { return n * 2; }\nint more(int n) { return n + 1; }', code: 'printf("%d\\n", {=f}({=g}({=n})));' },
    fresh: { top: 'int add(int n) {\n    int total = 0;\n    total += n;\n    return total;\n}', code: 'add({=a});\nprintf("%d\\n", add({=b}));' },
    steps: { top: 'int f(int n) {\n    if (n == 0) return 0;\n    return n + f(n - 2);\n}', code: 'printf("%d\\n", f({=n}));' },
    lost: { top: 'int add_tax(int p) { return p + 18; }', code: 'int price = {=p};\nadd_tax(price);\nprintf("%d\\n", price);', line: 4, fix: 'price = add_tax(price);', why: 'The function hands the new price back, but nobody keeps it. `price` is still {=p}.' },
    twice: { top: 'int double_it(int n) { return n * 2; }\nint again(int (*f)(int), int n) { return f(f(n)); }', code: 'printf("%d\\n", again(double_it, {=n}));' },
    leave: { top: 'int size(int n) {\n    if (n > 10) return 1;\n    if (n > 5) return 2;\n    return 3;\n}', code: 'printf("%d\\n", size({=a}) + size({=b}));' },
    shared: { top: 'void fix(int *xs) { xs[0] = {=k}; }', code: 'int nums[] = {{=a}, {=b}};\nfix(nums);\nprintf("%d\\n", nums[0] + nums[1]);' },
    end: { top: 'int up_to(int n) {\n    if (n == 0) return 1;\n    return n + up_to(n - 1);\n}', code: 'printf("%d\\n", up_to({=n}));', line: 2, fix: '    if (n == 0) return 0;', why: 'The last call adds a 1 that belongs to nobody. The sum of no numbers is 0.' },
    'same-name': { top: 'int twice(int x) { return x * 2; }', code: 'int x = {=x};\nprintf("%d\\n", twice({=a}) + x);' },
    counters: { top: 'struct counter { int count; };\nint step(struct counter *c) {\n    c->count += {=k};\n    return c->count;\n}', code: 'struct counter a = {0}, b = {0};\nstep(&a);\nstep(&a);\nprintf("%d ", step(&a));\nprintf("%d\\n", step(&b));' },
  },
}
export default pack
