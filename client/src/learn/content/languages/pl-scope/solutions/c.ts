import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  add: prog`
#include <stdio.h>

int total = 0;

void add(int n) {
    total += n;
}

int main(void) {
    int n;
    while (scanf("%d", &n) == 1) add(n);
    printf("%d\n", total);
    return 0;
}
`,
  best: prog`
#include <stdio.h>

int main(void) {
    int best = 0;
    int n;
    while (scanf("%d", &n) == 1) {
        if (n > best) best = n;
    }
    printf("%d\n", best);
    return 0;
}
`,
  highest: prog`
#include <stdio.h>

int highest(int n) {
    static int top = 0;
    if (n > top) top = n;
    return top;
}

int main(void) {
    int n;
    while (scanf("%d", &n) == 1) printf("%d\n", highest(n));
    return 0;
}
`,
}
export default solutions
