import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'number-rows': prog`
#include <stdio.h>

int main(void) {
    // This part reads n.
    int n;
    if (scanf("%d", &n) != 1) return 1;

    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= r; c++) {
            printf("%d", r);
        }
        printf("\n");
    }
    return 0;
}
`,
  cross: prog`
#include <stdio.h>

int main(void) {
    // This part reads n.
    int n;
    if (scanf("%d", &n) != 1) return 1;

    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n; c++) {
            if (r == c || r + c == n + 1) {
                printf("*");
            } else {
                printf(".");
            }
        }
        printf("\n");
    }
    return 0;
}
`,
  bars: prog`
#include <stdio.h>

int main(void) {
    // This part reads sold.
    int sold[100];
    int n = 0;
    while (n < 100 && scanf("%d", &sold[n]) == 1) n++;

    for (int i = 0; i < n; i++) {
        int books = sold[i];
        printf("%d ", books);
        for (int k = 0; k < books; k++) {
            printf("*");
        }
        printf("\n");
    }
    return 0;
}
`,
  calendar: prog`
#include <stdio.h>

int main(void) {
    // This part reads first and days.
    int first, days;
    if (scanf("%d %d", &first, &days) != 2) return 1;

    for (int blank = 1; blank < first; blank++) {
        printf("   ");
    }
    for (int day = 1; day <= days; day++) {
        printf("%3d", day);
        if ((day + first - 1) % 7 == 0 || day == days) {
            printf("\n");
        }
    }
    return 0;
}
`,
}
export default solutions
