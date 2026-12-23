import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

/** Nested loops and patterns: the tasks solved in C. */
const solutions: PackSolutions = {
  rect: prog`
#include <stdio.h>

int main(void) {
    int rows, cols;
    if (scanf("%d %d", &rows, &cols) != 2) return 1;
    for (int r = 1; r <= rows; r++) {
        for (int c = 1; c <= cols; c++) {
            printf("*");
        }
        printf("\n");
    }
    return 0;
}
`,
  down: prog`
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n - r + 1; c++) {
            printf("*");
        }
        printf("\n");
    }
    return 0;
}
`,
  pyramid: prog`
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n - r; c++) {
            printf(" ");
        }
        for (int c = 1; c <= 2 * r - 1; c++) {
            printf("*");
        }
        printf("\n");
    }
    return 0;
}
`,
  table: prog`
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n; c++) {
            printf("%4d", r * c);
        }
        printf("\n");
    }
    return 0;
}
`,
  frame: prog`
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n; c++) {
            if (r == 1 || r == n || c == 1 || c == n) {
                printf("*");
            } else {
                printf(" ");
            }
        }
        printf("\n");
    }
    return 0;
}
`,
}
export default solutions
