import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  doubling: prog`
#include <stdio.h>

int main(void) {
    int goal;
    if (scanf("%d", &goal) != 1) return 1;
    int money = 1, days = 0;
    while (money < goal) {
        money *= 2;
        days++;
    }
    printf("%d\n", days);
}
`,
  table: prog`
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    for (int i = 1; i <= 5; i++) {
        printf("%d\n", n * i);
    }
}
`,
  above: prog`
#include <stdio.h>

int main(void) {
    int temps[100];
    int n = 0;
    while (n < 100 && scanf("%d", &temps[n]) == 1) n++;
    for (int i = 0; i < n; i++) {
        if (temps[i] > 30) printf("%d\n", temps[i]);
    }
}
`,
  'first-negative': prog`
#include <stdio.h>

int main(void) {
    int xs[100];
    int n = 0;
    while (n < 100 && scanf("%d", &xs[n]) == 1) n++;
    int at = -1;
    for (int i = 0; i < n; i++) {
        if (xs[i] < 0) {
            at = i;
            break;
        }
    }
    if (at >= 0) printf("%d\n", at);
    else printf("none\n");
}
`,
  streak: prog`
#include <stdio.h>

int main(void) {
    int days[100];
    int n = 0;
    while (n < 100 && scanf("%d", &days[n]) == 1) n++;
    int now = 0, best = 0;
    for (int i = 0; i < n; i++) {
        if (days[i] == 1) now++;
        else now = 0;
        if (now > best) best = now;
    }
    printf("%d\n", best);
}
`,
}
export default solutions
