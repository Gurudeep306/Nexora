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
  marks: prog`
#include <stdio.h>

int main(void) {
    int pupils;
    if (scanf("%d", &pupils) != 1) return 1;
    for (int p = 0; p < pupils; p++) {
        int sum = 0;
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
  limit: prog`
#include <stdio.h>

int limit = 50;

int above(int speed, int allowed) {
    return speed > allowed ? speed - allowed : 0;
}

int main(void) {
    int speed, school;
    if (scanf("%d %d", &speed, &school) != 2) return 1;
    if (school == 1) {
        int limit = 30;
        printf("%d\n", above(speed, limit));
    } else {
        printf("%d\n", above(speed, limit));
    }
    printf("%d\n", limit);
    return 0;
}
`,
}
export default solutions
